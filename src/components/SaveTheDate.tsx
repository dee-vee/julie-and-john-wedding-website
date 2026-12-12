import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import envelope from '../assets/save-date/envelope.webp';
import lining from '../assets/save-date/lining.webp';
import pocket from '../assets/save-date/pocket.webp';
import card from '../assets/save-date/printed-card.webp';
import flowers from '../assets/save-date/flowers.webp';
import greenery from '../assets/save-date/greenery.webp';
import cover from '../assets/julie-john-cover.webp';
import portrait from '../assets/story/photo-01.webp';
import thirdPortrait from '../assets/story/photo-03.webp';
import './save-the-date.css';

import { googleCalendar } from './wedding-calendar';

async function saveInvitation() {
  const layers = [
    { src: lining, x: .08, y: .43 - .84 * 862 / 807, width: .84, ratio: 807 / 862 },
    { src: cover, x: .13, y: -.34, width: .235, ratio: 1 / 1.06 },
    { src: portrait, x: .13, y: -.08, width: .235, ratio: 1 / 1.06 },
    { src: card, x: .33, y: -.43, width: .5124, ratio: 500 / 744 },
    { src: pocket, x: .08, y: -.081, width: .84, ratio: 807 / 491 },
    { src: greenery, x: .826, y: -.157, width: .168 },
    { src: flowers, x: .29, y: .032, width: .2856 },
  ];
  const size = 1600;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const renderingContext = canvas.getContext('2d');
  if (!renderingContext) throw new Error('Canvas unavailable');  const context = renderingContext;

  const images = await Promise.all(layers.map(async ({ src }) => {
    const image = new Image();
    image.src = src;
    await image.decode();
    return image;
  }));

  context.scale(size, size);
  context.fillStyle = '#fff';
  context.fillRect(0, 0, 1, 1);
  context.translate(0, .5);
  function draw(index: number) {
    const { x, y, width, ratio } = layers[index];
    const image = images[index];
    const height = width / (ratio ?? image.naturalWidth / image.naturalHeight);
    const coverScale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
    const sourceWidth = width / coverScale;
    const sourceHeight = height / coverScale;
    context.drawImage(image, (image.naturalWidth - sourceWidth) / 2,
      (image.naturalHeight - sourceHeight) / 2, sourceWidth, sourceHeight, x, y, width, height);
  }

  draw(0);
  context.save();
  context.beginPath();
  context.rect(0, -.5, 1, .93);
  context.clip();
  context.save();
  context.translate(.248, -.087);
  context.rotate(-23 * Math.PI / 180);
  context.translate(-.248, .087);
  context.fillStyle = '#f4efe4';
  context.fillRect(.112, -.358, .271, .546);
  context.filter = 'grayscale(1)';
  draw(1);
  draw(2);
  context.restore();
  context.save();
  context.translate(.586, -.049);
  context.rotate(10 * Math.PI / 180);
  context.translate(-.586, .049);
  draw(3);
  context.restore();
  context.restore();
  draw(4);
  draw(5);
  draw(6);

  const link = document.createElement('a');
  link.download = 'julie-and-john-save-the-date.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
}

async function saveLetterImage(lines: string[]) {
  const [background, ...photos] = await Promise.all([lining, cover, portrait, thirdPortrait].map(async (src) => {
    const image = new Image();
    image.src = src;
    await image.decode();
    return image;
  }));
  await document.fonts.ready;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1600;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, 1600, 1600);
  ctx.drawImage(background, 160, 116, 1280, 1368);
  ctx.fillStyle = '#fff9ec';
  ctx.fillRect(352, 285, 896, 1030);

  const creases = [628, 971];
  for (const y of creases) {
    const shade = ctx.createLinearGradient(0, y - 10, 0, y + 12);
    shade.addColorStop(0, '#fff9ec');
    shade.addColorStop(.48, '#fffdf6');
    shade.addColorStop(.51, '#e9dfcc');
    shade.addColorStop(1, '#fff9ec');
    ctx.fillStyle = shade;
    ctx.fillRect(352, y - 10, 896, 22);
  }

  photos.forEach((photo, index) => {
    ctx.save();
    ctx.translate(555 + index * 245, 459);
    ctx.rotate([-8, 0, 7][index] * Math.PI / 180);
    ctx.fillStyle = '#fffefa';
    ctx.shadowColor = '#33271938';
    ctx.shadowBlur = 10;
    ctx.fillRect(-103, -116, 206, 232);
    ctx.shadowBlur = 0;
    const scale = Math.max(184 / photo.naturalWidth, 190 / photo.naturalHeight);
    const width = 184 / scale;
    const height = 190 / scale;
    ctx.drawImage(photo, (photo.naturalWidth - width) / 2, (photo.naturalHeight - height) / 2,
      width, height, -92, -105, 184, 190);
    ctx.restore();
  });

  const fonts = ['36px', 'italic 106px', '50px', '50px', 'italic 34px'];
  const baselines = [755, 866, 1083, 1147, 1218];
  ctx.textAlign = 'center';
  ctx.fillStyle = '#39382e';
  lines.forEach((line, index) => {
    ctx.font = `${fonts[index]} "Noto Serif Display", Georgia, serif`;
    ctx.fillText(line, 800, baselines[index], 770);
  });

  const png = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('PNG unavailable')), 'image/png');
  });
  const file = new File([png], 'julie-and-john-save-the-date.png', { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
    }
  }
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

export default function SaveTheDate({ letter = false, reverseClose = false }: { letter?: boolean; reverseClose?: boolean }) {
  const { t } = useTranslation();
  const [opened, setOpened] = useState(false);
  const [closingLetter, setClosingLetter] = useState(false);

  useEffect(() => {
    if (!closingLetter) return;
    const timer = window.setTimeout(() => {
      setOpened(false);
      setClosingLetter(false);
    }, reverseClose ? 1770 : 1200);
    return () => window.clearTimeout(timer);
  }, [closingLetter, reverseClose]);
  const [imageError, setImageError] = useState(false);
  const openButton = useRef<HTMLButtonElement>(null);
  const cardTitle = useRef<HTMLHeadingElement>(null);
  const hasInteracted = useRef(false);

  useEffect(() => {
    if (!hasInteracted.current) return;
    (opened ? cardTitle : openButton).current?.focus({ preventScroll: true });
  }, [opened]);

  return (
    <main className="save-date">
      <div className={letter ? "save-date-stage save-date-letter" : "save-date-stage"} data-open={opened} data-letter-close={closingLetter ? (reverseClose ? "reverse" : "fade") : undefined}>
        <div className="save-date-art">
          <div className="save-date-pocket-stack">
            <img className="save-date-lining" src={lining} alt="" />
            <img className="save-date-lid" src={lining} alt="" />
            <div className="save-date-inserts" inert={!opened}>
              {letter ? (
                <article className="save-date-paper">
                  <div className="save-date-paper-fold">
                    <div className="save-date-paper-front save-date-polaroids" aria-hidden="true">
                      {[cover, portrait, thirdPortrait].map((photo) => (
                        <img key={photo} src={photo} alt="" />
                      ))}
                    </div>
                    <div className="save-date-paper-back" aria-hidden="true">J &amp; J</div>
                  </div>
                  <div className="save-date-paper-middle">
                    <p>{t('saveTheDate.title')}</p>
                    <h1 ref={cardTitle} tabIndex={-1}>{t('title')}</h1>
                  </div>
                  <div className="save-date-paper-lower-fold">
                    <div className="save-date-paper-details">
                      <time dateTime="2027-11-27">{t('weddingDate')}</time>
                      <p>{t('weddingLocation')}</p>
                      <p className="save-date-paper-note">{t('saveTheDate.formalInvitation')}</p>
                    </div>
                    <div className="save-date-paper-back" aria-hidden="true" />
                  </div>
                </article>
              ) : (
                <>
                  <div className="save-date-strip" aria-hidden="true">
                    <img src={cover} alt="" />
                    <img src={portrait} alt="" />
                  </div>
                  <h1 className="save-date-card" ref={cardTitle} tabIndex={-1}>
                    <img src={card} alt={`${t('saveTheDate.title')} · ${t('title')} · ${t('weddingDate')} · ${t('weddingLocation')}`} />
                  </h1>
                </>
              )}
            </div>
            <img className="save-date-pocket" src={pocket} alt="" />
            {!letter && <img className="save-date-greenery" src={greenery} alt="" />}
            {!letter && <img className="save-date-flowers" src={flowers} alt="" />}
            <img className="save-date-flap" src={envelope} alt="" />
            <button
              className="save-date-open"
              ref={openButton}
              type="button"
              aria-label={t('saveTheDate.open')}
              inert={opened}
              onClick={() => {
                hasInteracted.current = true;
                setOpened(true);
              }}
            >
              <img src={envelope} alt="" />
            </button>
          </div>
        </div>
        {!opened && <p className="save-date-hint">{t('saveTheDate.open')}</p>}
      </div>
      {opened && (
        <div className="save-date-toolbar">
          <h2>{t('saveTheDate.calendarTitle')}</h2>
      <div className="save-date-calendar">
        <a href={`${import.meta.env.BASE_URL}julie-and-john-wedding.ics`} download>
          {t('saveTheDate.appleCalendar')}
        </a>
        <a href={googleCalendar.href}>{t('saveTheDate.googleCalendar')}</a>
      </div>
      {/MicroMessenger/i.test(navigator.userAgent) && (
        <p className="save-date-calendar-help">{t('saveTheDate.wechatCalendarHelp')}</p>
      )}
          <button className="save-date-save-image" type="button" onClick={() => {
            setImageError(false);
            const save = letter
              ? saveLetterImage([
                  t('saveTheDate.title').toLocaleUpperCase(), t('title'), t('weddingDate'),
                  t('weddingLocation'), t('saveTheDate.formalInvitation'),
                ])
              : saveInvitation();
            void save.catch(() => setImageError(true));
          }}>
            {t(letter ? 'saveTheDate.savePhotos' : 'saveTheDate.saveImage')}
          </button>
          {imageError && <p role="alert">{t('saveTheDate.imageError')}</p>}
          <div>
            <button type="button" className="save-date-save-image" disabled={closingLetter} onClick={() => {
              setImageError(false);
              if (letter && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                setClosingLetter(true);
              } else {
                setOpened(false);
              }
            }}>
              {t('saveTheDate.close')}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
