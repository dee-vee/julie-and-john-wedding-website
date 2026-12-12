import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import doorArtwork from '../assets/save-date/garden-sage-doors.webp';
import garden from '../assets/save-date/garden-arch.webp';
import mobileGarden from '../assets/save-date/garden-mobile.webp';
import { googleCalendar } from './wedding-calendar';
import './garden-save-the-date.css';

export default function GardenSaveTheDate() {
  const { t } = useTranslation();
  const [entered, setEntered] = useState(false);
  const [imageError, setImageError] = useState(false);
  async function savePicture() {
    const image = new Image();
    const doors = new Image();
    image.src = garden;
    doors.src = doorArtwork;
    await Promise.all([image.decode(), doors.decode(), document.fonts.ready]);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!image?.naturalWidth || !ctx) {
      setImageError(true);
      return;
    }

    setImageError(false);
    const width = canvas.width = image.naturalWidth;
    const height = canvas.height = image.naturalHeight;
    ctx.drawImage(image, 0, 0);
    const half = width * .2355;
    const top = height * .193;
    const bottom = height * .881;
    const middle = width / 2;
    const curve = (bottom - top) * .29;
    ctx.beginPath();
    ctx.ellipse(middle, top + curve, half, curve, 0, Math.PI, 2 * Math.PI);
    ctx.lineTo(middle + half, bottom);
    ctx.lineTo(middle - half, bottom);
    ctx.closePath();
    ctx.fillStyle = '#fffcf1bf';
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#172512';
    const lines = [
      [t('saveTheDate.title').toLocaleUpperCase(), .29, .043],
      [t('title'), .44, .105],
      [t('weddingDate'), .58, .05],
      [t('weddingLocation'), .66, .05],
      [t('saveTheDate.formalInvitation'), .77, .043],
    ] as const;
    for (const [line, position, size] of lines) {
      ctx.font = `${half * 2 * size}px "Noto Serif Display", Georgia, serif`;
      ctx.fillText(line, middle, top + (bottom - top) * position, half * 1.75);
    }
    // Project each door face outward from its hinge to match the open state.
    const leafWidth = doors.naturalWidth * .2355;
    const leafHeight = doors.naturalHeight * .688;
    const strips = 96;
    for (const side of [-1, 1]) {
      const hinge = middle + side * half;
      for (let strip = 0; strip < strips; strip++) {
        const progress = strip / strips;
        const sourceX = side < 0
          ? doors.naturalWidth * .2645 + progress * leafWidth
          : doors.naturalWidth * .7355 - (progress + 1 / strips) * leafWidth;
        const arch = curve * (1 - Math.sqrt(1 - (1 - progress) ** 2));
        const doorTop = top + arch - height * .07 * progress;
        const doorBottom = bottom + height * .07 * progress;
        const stripWidth = width * .078 / strips;
        const x = hinge + side * stripWidth * strip - (side < 0 ? stripWidth : 0);
        const sourceTop = (top + arch) / height * doors.naturalHeight;
        ctx.drawImage(doors, sourceX, sourceTop, leafWidth / strips,
          leafHeight - arch / height * doors.naturalHeight,
          x, doorTop, stripWidth + .35, doorBottom - doorTop);
      }
    }

    canvas.toBlob((imageFile) => {
      if (!imageFile) {
        setImageError(true);
        return;
      }
      const url = URL.createObjectURL(imageFile);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'julie-and-john-garden-save-the-date.png';
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
    }, 'image/png');
  }

  const entrance = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const interacted = useRef(false);

  useEffect(() => {
    if (interacted.current) (entered ? heading : entrance).current?.focus({ preventScroll: true });
  }, [entered]);

  return (
    <main className="garden-invitation" data-entered={entered}>
      <div className="garden-frame">
        <picture>
          <source media="(max-aspect-ratio: 7/8)" srcSet={mobileGarden} />
          <img className="garden-scene" src={garden} alt="" fetchPriority="high" />
        </picture>
        <div className="garden-gate" aria-hidden="true">
          <div className="garden-gate-leaf" />
          <div className="garden-gate-leaf" />
        </div>
        {entered && (
          <article className="garden-card">
            <p className="garden-label">{t('saveTheDate.title')}</p>
            <h1 ref={heading} tabIndex={-1}>{t('title')}</h1>
            <time dateTime="2027-11-27">{t('weddingDate')}</time>
            <p>{t('weddingLocation')}</p>
            <p className="garden-note">{t('saveTheDate.formalInvitation')}</p>
          </article>
        )}
      </div>
      {entered && (
        <details className="garden-actions" onKeyDown={(event) => {
          if (event.key !== 'Escape' || !event.currentTarget.open) return;
          event.currentTarget.open = false;
          event.currentTarget.querySelector('summary')?.focus();
        }}>
          <summary aria-label={t('saveTheDate.gardenDownloads')}>
            <span className="garden-download-icon" aria-hidden="true">↓</span>
          </summary>
          <div className="garden-download-options">
            <a href={`${import.meta.env.BASE_URL}julie-and-john-wedding.ics`} download>
              {t('saveTheDate.gardenAppleCalendar')}
            </a>
            <a href={googleCalendar.href}>{t('saveTheDate.gardenGoogleCalendar')}</a>
            <button type="button" onClick={() => void savePicture().catch(() => setImageError(true))}>{t('saveTheDate.savePhotos')}</button>
            {imageError && <p role="alert">{t('saveTheDate.imageError')}</p>}
          </div>
        </details>
      )}
      <button
        className="garden-enter"
        ref={entrance}
        type="button"
        onClick={() => {
          interacted.current = true;
          setEntered((current) => !current);
        }}
      >
        <span>{t(entered ? 'saveTheDate.gardenBack' : 'saveTheDate.gardenEnter')}</span>
      </button>
    </main>
  );
}
