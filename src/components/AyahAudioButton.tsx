import React, { useEffect, useId, useRef, useState } from 'react';
import { Loader2, Pause, Volume2, VolumeX } from 'lucide-react';
import { buildAyahAudioUrl, getReciterById } from '../lib/audio-service';
import type { ReciterId } from '../types/app';

const AUDIO_STOP_EVENT = 'keluarga-qurani-stop-audio';

interface AyahAudioButtonProps {
  surahNumber: number;
  ayahNumber: number;
  reciterId: ReciterId;
  label?: string;
  compact?: boolean;
}

export const AyahAudioButton: React.FC<AyahAudioButtonProps> = ({
  surahNumber,
  ayahNumber,
  reciterId,
  label = 'Putar Murottal',
  compact = false,
}) => {
  const instanceId = useId();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'playing' | 'error'>(
    'idle'
  );

  const stopPlayback = () => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setStatus('idle');
  };

  // Stop playback when verse/reciter changes or component unmounts
  useEffect(() => {
    return () => {
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        audio.src = '';
        audioRef.current = null;
      }
    };
  }, [surahNumber, ayahNumber, reciterId]);

  useEffect(() => {
    setStatus('idle');
  }, [surahNumber, ayahNumber, reciterId]);

  // Stop if another AyahAudioButton starts playing
  useEffect(() => {
    const onStopOther = (ev: Event) => {
      const custom = ev as CustomEvent<string>;
      if (custom.detail !== instanceId) {
        stopPlayback();
      }
    };
    window.addEventListener(AUDIO_STOP_EVENT, onStopOther);
    return () => window.removeEventListener(AUDIO_STOP_EVENT, onStopOther);
  }, [instanceId]);

  const handleToggle = async () => {
    if (status === 'playing' || status === 'loading') {
      stopPlayback();
      return;
    }

    window.dispatchEvent(new CustomEvent(AUDIO_STOP_EVENT, { detail: instanceId }));

    const url = buildAyahAudioUrl(surahNumber, ayahNumber, reciterId);
    const audio = new Audio(url);
    audioRef.current = audio;
    setStatus('loading');

    audio.onplaying = () => setStatus('playing');
    audio.onended = () => setStatus('idle');
    audio.onerror = () => setStatus('error');

    try {
      await audio.play();
      setStatus('playing');
    } catch {
      setStatus('error');
    }
  };

  const reciter = getReciterById(reciterId);

  return (
    <div className="inline-flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleToggle}
        aria-label={
          status === 'playing'
            ? `Jeda murottal surat ${surahNumber} ayat ${ayahNumber}`
            : `Putar murottal surat ${surahNumber} ayat ${ayahNumber} (${reciter.shortName})`
        }
        className={`inline-flex items-center gap-1.5 rounded-xl border font-semibold transition-colors ${
          compact ? 'px-2.5 py-1.5 text-xs' : 'px-3.5 py-2 text-xs sm:text-sm'
        } ${
          status === 'playing'
            ? 'border-[#145346] bg-[#145346] text-white'
            : status === 'error'
              ? 'border-[#B84233]/40 bg-[#FDF2F0] text-[#B84233]'
              : 'border-[#DCE4DC] bg-[#F6F8F5] text-[#145346] hover:border-[#145346] hover:bg-[#EDF3EE]'
        }`}
      >
        {status === 'loading' ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : status === 'playing' ? (
          <Pause className="h-3.5 w-3.5" />
        ) : status === 'error' ? (
          <VolumeX className="h-3.5 w-3.5" />
        ) : (
          <Volume2 className="h-3.5 w-3.5" />
        )}
        <span>
          {status === 'playing'
            ? 'Jeda Murottal'
            : status === 'loading'
              ? 'Memuat audio...'
              : status === 'error'
                ? 'Audio offline — Coba lagi'
                : label}
        </span>
        {!compact && status === 'idle' && (
          <span className="hidden text-[11px] font-normal text-[#526860] sm:inline">
            ({reciter.shortName})
          </span>
        )}
      </button>
    </div>
  );
};
