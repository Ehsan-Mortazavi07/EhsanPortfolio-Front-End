"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import { ArrowLeft2, ArrowRight2, CloseCircle, Maximize4 } from "iconsax-reactjs";
import { RemoteImage } from "@/components/common/media";
import { useTranslation } from "@/common/i18n/useTranslation";

type Props = { images: string[]; title: string };

const SWIPE_DISTANCE = 50;

/** Keeps the selected thumbnail visible by scrolling its strip only, never the page. */
function useFollowSelected(index: number) {
  const strip = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = strip.current;
    const item = box?.children[index];
    if (!box || !item) return;
    const outer = box.getBoundingClientRect();
    const inner = item.getBoundingClientRect();
    box.scrollBy({
      left: inner.left + inner.width / 2 - (outer.left + outer.width / 2),
      top: inner.top + inner.height / 2 - (outer.top + outer.height / 2),
      behavior: "smooth",
    });
  }, [index]);

  return strip;
}

export function ProjectGallery({ images, title }: Props) {
  const { t, locale } = useTranslation();
  const [selected, setSelected] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const touchStart = useRef<number | null>(null);
  const swiped = useRef(false);
  const count = images.length;
  const index = Math.min(selected, count - 1);
  const isRtl = locale === "fa";
  const strip = useFollowSelected(index);
  const zoomStrip = useFollowSelected(zoomed ? index : -1);

  const digits = (value: number) => value.toLocaleString(isRtl ? "fa-IR" : "en-US");
  const label = (i: number) => `${title}${isRtl ? "،" : ","} ${t("projects.galleryImage")} ${digits(i + 1)}`;
  const select = (i: number) => setSelected((i + count) % count);
  const Previous = isRtl ? ArrowRight2 : ArrowLeft2;
  const Next = isRtl ? ArrowLeft2 : ArrowRight2;

  useEffect(() => {
    const element = dialog.current;
    if (!zoomed || !element) return;
    if (!element.open) element.showModal();
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = overflow;
    };
  }, [zoomed]);

  function onKeyDown(event: KeyboardEvent) {
    if (count < 2 || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
    event.preventDefault();
    const forward = event.key === (isRtl ? "ArrowLeft" : "ArrowRight");
    select(index + (forward ? 1 : -1));
  }

  function onTouchStart(event: TouchEvent) {
    swiped.current = false;
    touchStart.current = event.touches.length === 1 ? event.touches[0].clientX : null;
  }

  function onTouchEnd(event: TouchEvent) {
    const start = touchStart.current;
    touchStart.current = null;
    if (start === null || count < 2) return;
    const distance = event.changedTouches[0].clientX - start;
    if (Math.abs(distance) < SWIPE_DISTANCE) return;
    swiped.current = true;
    const forward = isRtl ? distance > 0 : distance < 0;
    select(index + (forward ? 1 : -1));
  }

  const thumbnails = (ref: typeof strip, className: string) => (
    <div ref={ref} className={`gallery-thumbs ${className}`}>
      {images.map((image, i) => (
        <button
          key={image}
          type="button"
          className="gallery-thumb"
          aria-label={label(i)}
          aria-current={i === index}
          onClick={() => select(i)}
        >
          <RemoteImage src={image} alt="" fill loading="eager" sizes="104px" className="object-cover object-top" />
        </button>
      ))}
    </div>
  );

  const arrows = count > 1 && (
    <>
      <button
        type="button"
        data-keep
        className="gallery-control gallery-arrow start-3"
        aria-label={t("projects.galleryPrevious")}
        onClick={() => select(index - 1)}
      >
        <Previous size={20} />
      </button>
      <button
        type="button"
        data-keep
        className="gallery-control gallery-arrow end-3"
        aria-label={t("projects.galleryNext")}
        onClick={() => select(index + 1)}
      >
        <Next size={20} />
      </button>
    </>
  );

  return (
    <section aria-label={t("projects.gallery")} onKeyDown={onKeyDown}>
      <div className={count > 1 ? "gallery-layout" : undefined}>
        <div
          className="gallery-stage"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {images.map((image, i) => (
            <div key={image} className="gallery-slide" data-active={i === index} aria-hidden={i !== index}>
              <RemoteImage
                src={image}
                alt={label(i)}
                fill
                quality={100}
                priority={i === 0}
                sizes="(min-width: 1024px) 880px, 100vw"
                className="object-contain"
              />
            </div>
          ))}
          <button
            type="button"
            className="absolute inset-0 cursor-zoom-in"
            aria-label={t("projects.galleryZoom")}
            tabIndex={-1}
            onClick={() => {
              if (!swiped.current) setZoomed(true);
            }}
          />
          <button
            type="button"
            className="gallery-control absolute end-3 top-3"
            aria-label={t("projects.galleryZoom")}
            onClick={() => setZoomed(true)}
          >
            <Maximize4 size={20} />
          </button>
          {arrows}
        </div>
        {count > 1 ? (
          <div className="gallery-rail">{thumbnails(strip, "gallery-thumbs-rail")}</div>
        ) : null}
      </div>

      {zoomed ? (
        <dialog
          ref={dialog}
          className="gallery-lightbox"
          aria-label={title}
          onClose={() => setZoomed(false)}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          onClick={(event) => {
            // Only the picture and the controls keep the viewer open.
            if (swiped.current) return;
            if (!(event.target as HTMLElement).closest("[data-keep], button")) dialog.current?.close();
          }}
        >
          <div className="flex items-center justify-between gap-3 p-4">
            <span className="text-sm font-semibold tabular-nums" dir="ltr" aria-live="polite">
              {digits(index + 1)} / {digits(count)}
            </span>
            <button
              type="button"
              className="gallery-control"
              aria-label={t("projects.galleryClose")}
              onClick={() => dialog.current?.close()}
            >
              <CloseCircle size={22} />
            </button>
          </div>
          <div className="relative min-h-0 flex-1">
            <div className="absolute inset-0 flex items-center justify-center px-3 sm:px-20">
              {/* The original file keeps its own proportions, so a tap beside it closes. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                key={images[index]}
                src={images[index]}
                alt={label(index)}
                data-keep
                className="gallery-zoom-image"
              />
            </div>
            {arrows}
          </div>
          {count > 1 ? thumbnails(zoomStrip, "gallery-thumbs-lightbox") : null}
        </dialog>
      ) : null}
    </section>
  );
}
