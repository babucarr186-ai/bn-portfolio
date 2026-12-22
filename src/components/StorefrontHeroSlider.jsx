import React, { useEffect, useId, useRef, useState } from 'react';
import { storefrontHeroSlides } from '../storefrontHeroSlides.js';
import './StorefrontHeroSlider.css';

const AUTOPLAY_DELAY_MS = 5000;
const SWIPE_THRESHOLD_PX = 56;
const STORE_LOGO_SRC = `${import.meta.env.BASE_URL || './'}icons/wood-maskable-192.png`;

function ArrowIcon({ direction }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {direction === 'prev' ? <path d="M15 18 9 12l6-6" /> : <path d="m9 18 6-6-6-6" />}
    </svg>
  );
}

function HeroVideo({ slide, swipedRef }) {
  const videoRef = useRef(null);
  const [status, setStatus] = useState('waiting');

  function playVideo() {
    const video = videoRef.current;
    if (!video || video.error) return;
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.play().catch(() => {
      if (video.paused) setStatus(video.error ? 'failed' : 'blocked');
    });
  }

  useEffect(() => {
    const video = videoRef.current;
    // Some mobile browsers leave play() pending instead of rejecting it.
    const timer = window.setTimeout(() => {
      setStatus((current) => current === 'waiting' ? 'blocked' : current);
    }, 1500);
    // The active slide mounts offscreen before the carousel moves it into view.
    let observer;
    if (window.IntersectionObserver) {
      observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) playVideo();
        else video.pause();
      });
      observer.observe(video);
    } else {
      playVideo();
    }
    return () => {
      window.clearTimeout(timer);
      observer?.disconnect();
    };
  }, []);

  return (
    <>
      <video
        ref={videoRef}
        className="uas-hero__video"
        style={{ opacity: status === 'playing' ? 1 : 0 }}
        src={slide.video}
        poster={slide.image.src}
        muted
        loop
        playsInline
        disablePictureInPicture
        aria-hidden="true"
        onPlaying={() => setStatus('playing')}
        onPause={(event) => setStatus(event.currentTarget.error ? 'failed' : 'blocked')}
        onError={() => setStatus('failed')}
      />
      {status === 'blocked' && (
        <button
          type="button"
          className="uas-hero__play"
          aria-label={`Play video: ${slide.title}`}
          onClick={(event) => {
            if (!event.detail || !swipedRef.current) playVideo();
          }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M7 3v18l14-9z" />
          </svg>
        </button>
      )}
    </>
  );
}

export default function StorefrontHeroSlider() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [loadedSlides, setLoadedSlides] = useState(() => new Set());
  const pointerStateRef = useRef({ startX: 0, startY: 0, tracking: false });
  const swipedRef = useRef(false);
  const carouselId = useId();

  function goToSlide(nextIndex) {
    const normalized = (nextIndex + storefrontHeroSlides.length) % storefrontHeroSlides.length;
    setActiveIndex(normalized);
  }

  function goToNext() {
    goToSlide(activeIndex + 1);
  }

  function goToPrevious() {
    goToSlide(activeIndex - 1);
  }

  useEffect(() => {
    if (isPaused || storefrontHeroSlides.length <= 1) return undefined;

    const timeoutId = window.setTimeout(() => {
      setActiveIndex((index) => (index + 1) % storefrontHeroSlides.length);
    }, AUTOPLAY_DELAY_MS);

    return () => window.clearTimeout(timeoutId);
  }, [activeIndex, isPaused]);

  function handleImageLoad(index) {
    setLoadedSlides((previous) => {
      if (previous.has(index)) return previous;
      const next = new Set(previous);
      next.add(index);
      return next;
    });
  }

  function handlePointerDown(event) {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    swipedRef.current = false;
    pointerStateRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      tracking: true,
    };
    setIsPaused(true);
  }

  function finishSwipe(event) {
    const pointerState = pointerStateRef.current;
    if (!pointerState.tracking) return;

    pointerStateRef.current = { startX: 0, startY: 0, tracking: false };

    const deltaX = event.clientX - pointerState.startX;
    const deltaY = event.clientY - pointerState.startY;
    const isHorizontalSwipe = Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > SWIPE_THRESHOLD_PX;

    if (isHorizontalSwipe) {
      swipedRef.current = true;
      if (deltaX < 0) goToNext();
      if (deltaX > 0) goToPrevious();
    }

    setIsPaused(false);
  }

  function handlePointerUp(event) {
    finishSwipe(event);
  }

  function handlePointerCancel() {
    pointerStateRef.current = { startX: 0, startY: 0, tracking: false };
    setIsPaused(false);
  }

  function handleKeyDown(event) {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setIsPaused(true);
      goToPrevious();
      return;
    }

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      setIsPaused(true);
      goToNext();
    }
  }

  const activeSlide = storefrontHeroSlides[activeIndex];
  const isActiveSlideLoaded = loadedSlides.has(activeIndex);

  return (
    <section className="uas-hero" aria-label="Featured product highlights">
      <div
        className="uas-hero__shell"
        aria-roledescription="carousel"
        aria-label="Uncle Apple Store featured slides"
      >
        <div className="uas-hero__loading" hidden={isActiveSlideLoaded} aria-hidden="true">
          <div className="uas-hero__loading-card">
            <span className="uas-hero__loading-bar uas-hero__loading-bar--sm" />
            <span className="uas-hero__loading-bar uas-hero__loading-bar--lg" />
            <span className="uas-hero__loading-bar uas-hero__loading-bar--md" />
          </div>
        </div>

        <div
          className="uas-hero__viewport"
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          onPointerLeave={handlePointerCancel}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocusCapture={() => setIsPaused(true)}
          onBlurCapture={() => setIsPaused(false)}
          onKeyDown={handleKeyDown}
          tabIndex={0}
        >
          <div className="uas-hero__track" style={{ transform: `translate3d(-${activeIndex * 100}%, 0, 0)` }}>
            {storefrontHeroSlides.map((slide, index) => {
              const isActive = index === activeIndex;

              return (
                <article
                  key={slide.id}
                  id={`${carouselId}-${slide.id}`}
                  className={`uas-hero__slide${isActive ? ' is-active' : ''}`}
                  aria-hidden={isActive ? 'false' : 'true'}
                  data-slide={slide.id}
                  data-theme={slide.theme || 'silver'}
                >
                  <div className="uas-hero__panel">
                    <div className="uas-hero__content">
                      {!slide.video && <div className="uas-hero__copy">
                        <div className="uas-hero__brand">
                          <img className="uas-hero__brandLogo" src={STORE_LOGO_SRC} alt="Uncle Apple Store" width="192" height="192" loading="eager" decoding="async" />
                          <span className="uas-hero__brandText">Uncle Apple Store</span>
                        </div>

                        {slide.eyebrow && <p className="uas-hero__eyebrow">{slide.eyebrow}</p>}
                        <h2 className="uas-hero__title">{slide.title}</h2>
                        <p className="uas-hero__subtitle">{slide.subtitle}</p>

                        <div className="uas-hero__actions">
                          <a className="uas-hero__button" href={slide.href}>
                            {slide.ctaLabel}
                          </a>
                        </div>
                      </div>}

                      {slide.linkImage && isActive && (
                        <a
                          className="uas-hero__imageLink"
                          href={slide.href}
                          aria-hidden="true"
                          tabIndex={-1}
                          onClick={(event) => {
                            if (swipedRef.current) event.preventDefault();
                          }}
                        />
                      )}

                      <div className="uas-hero__mediaWrap" aria-hidden={!slide.video}>
                        <div className="uas-hero__mediaGlow" />
                        <div className="uas-hero__mediaStage">
                          <picture>
                            {slide.image.desktopSrc ? (
                              <source media="(min-width: 761px)" srcSet={slide.image.desktopSrc} />
                            ) : null}
                            <img
                              className="uas-hero__image"
                              src={slide.image.src}
                              alt={slide.image.alt}
                              width={slide.image.width}
                              height={slide.image.height}
                              loading={index === 0 ? 'eager' : 'lazy'}
                              fetchPriority={index === 0 ? 'high' : 'auto'}
                              decoding="async"
                              onLoad={() => handleImageLoad(index)}
                            />
                          </picture>
                          {slide.video && isActive && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && (
                            <HeroVideo slide={slide} swipedRef={swipedRef} />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <div className="uas-hero__controls">
          <button
            type="button"
            className="uas-hero__nav"
            aria-label="Show previous slide"
            onClick={() => {
              setIsPaused(true);
              goToPrevious();
            }}
          >
            <ArrowIcon direction="prev" />
          </button>

          <div className="uas-hero__dots" role="tablist" aria-label="Choose a featured slide">
            {storefrontHeroSlides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-label={`Show slide ${index + 1}: ${slide.title}`}
                aria-controls={`${carouselId}-${slide.id}`}
                aria-selected={activeIndex === index}
                className={`uas-hero__dot${activeIndex === index ? ' is-active' : ''}`}
                onClick={() => {
                  setIsPaused(true);
                  goToSlide(index);
                }}
              />
            ))}
          </div>

          <button
            type="button"
            className="uas-hero__nav"
            aria-label="Show next slide"
            onClick={() => {
              setIsPaused(true);
              goToNext();
            }}
          >
            <ArrowIcon direction="next" />
          </button>
        </div>

        <p className="uas-hero__status" style={{ position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0, 0, 0, 0)', whiteSpace: 'nowrap', border: 0 }} aria-live="polite">
          {activeSlide.title}
        </p>
      </div>
    </section>
  );
}
