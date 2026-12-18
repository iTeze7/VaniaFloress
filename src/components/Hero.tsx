import { Gift, TreePine, Play, Pause } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import heroBg from '@/assets/hero-natal-enviado-desktop.webp.asset.json';
import heroBgMobile from '@/assets/hero-natal-enviado-mobile.webp.asset.json';
import videoDesktop from '@/assets/hero-natal-video-desktop.mp4.asset.json';
import videoMobile from '@/assets/hero-natal-video-mobile.mp4.asset.json';

const Hero = () => {
  const [videoSource, setVideoSource] = useState<string | null>(null);
  const [desktop, setDesktop] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !videoSource || videoFailed) return;
    video.muted = true;
    video.defaultMuted = true;
    void video.play().catch(() => setPlaying(false));
  }, [videoSource, videoFailed]);

  const togglePlayback = () => {
    if (playing) {
      videoRef.current?.pause();
      return;
    }
    if (!videoSource || videoFailed) {
      setVideoFailed(false);
      setVideoSource(desktop ? videoDesktop.url : videoMobile.url);
      return;
    }
    const video = videoRef.current;
    if (video) {
      video.muted = true;
      void video.play().catch(() => setPlaying(false));
    }
  };

  useEffect(() => {
    const wide = window.matchMedia('(min-width: 640px)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setDesktop(wide.matches);
      setVideoSource(reduced.matches ? null : wide.matches ? videoDesktop.url : videoMobile.url);
      setVideoFailed(false);
      setPlaying(false);
    };
    update();
    wide.addEventListener('change', update);
    reduced.addEventListener('change', update);
    return () => {
      wide.removeEventListener('change', update);
      reduced.removeEventListener('change', update);
    };
  }, []);

  const scrollToProducts = () => {
    const element = document.getElementById('produtos');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative w-full flex items-end justify-center overflow-hidden pb-12 sm:pb-20 min-h-[85vh] sm:min-h-0 sm:aspect-[1678/937]">
      {/* Background Image - responsive: vertical art for mobile, wide for desktop */}
      <div className="absolute inset-0">
        <picture>
          <source media="(min-width: 640px)" srcSet={heroBg.url} width={1678} height={937} />
          <img
            src={heroBgMobile.url}
            alt="Vânia Flores — Flores e cestas com decoração natalina delicada"
            className="w-full h-full object-cover object-center"
            width={937}
            height={1678}
            loading="eager"
            decoding="async"
          />
        </picture>
        {videoSource && !videoFailed && (
          <video
            ref={videoRef}
            key={videoSource}
            data-testid="christmas-hero-video"
            aria-label="Banner natalino animado da Vânia Flores"
            src={videoSource}
            poster={desktop ? heroBg.url : heroBgMobile.url}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            onPlaying={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onError={() => { setVideoFailed(true); setPlaying(false); }}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-background/10 to-transparent" />
      </div>

      <button
        type="button"
        onClick={togglePlayback}
        className="absolute bottom-3 right-3 z-20 inline-flex items-center gap-2 rounded-full border border-christmas-gold/40 bg-card/90 px-3 py-2 text-xs font-semibold text-christmas-green shadow-sm backdrop-blur-sm"
        aria-label={playing ? 'Pausar animação natalina' : 'Reproduzir animação natalina'}
      >
        {playing ? <Pause size={14} /> : <Play size={14} />}
        {playing ? 'Pausar animação' : 'Reproduzir animação'}
      </button>

      <div aria-hidden="true" data-testid="christmas-effects" className="christmas-effects absolute inset-0 pointer-events-none overflow-hidden">
        {Array.from({ length: 30 }, (_, i) => (
          <span key={`snow-${i}`} className="christmas-snow absolute rounded-full" style={{
            left: `${(i * 37 + 3) % 100}%`,
            width: `${3 + i % 4}px`, height: `${3 + i % 4}px`,
            animationDuration: `${11 + i % 8}s`, animationDelay: `${-i * 1.7}s`,
          }} />
        ))}
        {Array.from({ length: 12 }, (_, i) => (
          <span key={`star-${i}`} className="christmas-star absolute" style={{
            left: `${(i * 29 + 7) % 100}%`, top: `${8 + (i * 17) % 78}%`,
            fontSize: `${14 + i % 3 * 5}px`, animationDelay: `${-i * 0.6}s`,
          }}>✦</span>
        ))}
      </div>

      <div className="container mx-auto px-4 text-center relative z-10">
        <h1 className="sr-only">Vânia Flores — Buquês, Cestas e Arranjos Florais em Guarulhos/SP</h1>

        <p className="christmas-hero-message fade-in">
          <TreePine size={20} />
          Feliz Natal
          <Gift size={19} />
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center fade-in">
          <button
            onClick={scrollToProducts}
            className="btn-primary text-lg shadow-xl"
          >
            Ver Produtos
          </button>
          <a
            href="https://wa.me/5511974778870"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline text-lg bg-background/50 backdrop-blur-sm"
          >
            Fale Conosco
          </a>
        </div>
      </div>
    </section>
  );
};

export default Hero;
