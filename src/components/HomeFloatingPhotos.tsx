import { useEffect, useState } from "react";
import "../styles/floatingPhotos.css";

const verticalPhotos = [
  "https://i.imgur.com/MqyGDPa.jpeg",
  "https://i.imgur.com/bLxBfip.jpeg",
  "https://i.imgur.com/obVEiRF.jpeg",
  "https://i.imgur.com/MbLUC5t.jpeg",
  "https://i.imgur.com/U3ZncWl.jpeg",
  "https://i.imgur.com/r0qb0pD.jpeg",
];

const horizontalPhotos = [
  "https://i.imgur.com/7zkYMqp.jpeg",
  "https://i.imgur.com/ejMlVGA.jpeg",
  "https://i.imgur.com/Z37JPw3.jpeg",
  "https://i.imgur.com/Q5ANELC.jpeg",
  "https://i.imgur.com/cepQ1zr.jpeg",
  "https://i.imgur.com/62W2bzg.jpeg",
  "https://i.imgur.com/eUdPWws.jpeg",
];

type PhotoType = "vertical" | "horizontal";

type PhotoSlot = {
  type: PhotoType;
  photoIndex: number;
};

const initialSlots: PhotoSlot[] = [
  { type: "vertical", photoIndex: 0 },
  { type: "vertical", photoIndex: 1 },
  { type: "horizontal", photoIndex: 0 },

  { type: "horizontal", photoIndex: 1 },
  { type: "vertical", photoIndex: 2 },
  { type: "horizontal", photoIndex: 2 },
];

const ROTATION_INTERVAL = 30000;

const START_DELAYS = [
  5000,
  10000,
  15000,
  20000,
  25000,
  30000,
];

function getPhotoPool(type: PhotoType) {
  return type === "vertical"
    ? verticalPhotos
    : horizontalPhotos;
}

function getNewPhotoIndex(
  pool: string[],
  currentIndex: number,
  visibleIndexes: number[]
) {
  const availableIndexes = pool
    .map((_, index) => index)
    .filter(
      (index) =>
        index !== currentIndex &&
        !visibleIndexes.includes(index)
    );

  if (availableIndexes.length > 0) {
    return availableIndexes[
      Math.floor(Math.random() * availableIndexes.length)
    ];
  }

  const alternatives = pool
    .map((_, index) => index)
    .filter((index) => index !== currentIndex);

  if (alternatives.length === 0) {
    return currentIndex;
  }

  return alternatives[
    Math.floor(Math.random() * alternatives.length)
  ];
}

export default function HomeFloatingPhotos() {
  const [slots, setSlots] =
    useState<PhotoSlot[]>(initialSlots);

  const [fadingSlots, setFadingSlots] =
    useState<number[]>([]);

  useEffect(() => {
    const startTimeouts: number[] = [];
    const intervalIds: number[] = [];
    const fadeTimeouts: number[] = [];

    function rotatePhoto(slotIndex: number) {
      setFadingSlots((current) => {
        if (current.includes(slotIndex)) {
          return current;
        }

        return [...current, slotIndex];
      });

      const fadeTimeout = window.setTimeout(() => {
        setSlots((currentSlots) => {
          const currentSlot =
            currentSlots[slotIndex];

          if (!currentSlot) {
            return currentSlots;
          }

          const pool =
            getPhotoPool(currentSlot.type);

          const visibleIndexes = currentSlots
            .filter(
              (slot, index) =>
                index !== slotIndex &&
                slot.type === currentSlot.type
            )
            .map((slot) => slot.photoIndex);

          const newIndex =
            getNewPhotoIndex(
              pool,
              currentSlot.photoIndex,
              visibleIndexes
            );

          return currentSlots.map(
            (slot, index) =>
              index === slotIndex
                ? {
                    ...slot,
                    photoIndex: newIndex,
                  }
                : slot
          );
        });

        setFadingSlots((current) =>
          current.filter(
            (index) => index !== slotIndex
          )
        );
      }, 1000);

      fadeTimeouts.push(fadeTimeout);
    }

    START_DELAYS.forEach(
      (delay, slotIndex) => {
        const startTimeout =
          window.setTimeout(() => {
            rotatePhoto(slotIndex);

            const intervalId =
              window.setInterval(() => {
                rotatePhoto(slotIndex);
              }, ROTATION_INTERVAL);

            intervalIds.push(intervalId);
          }, delay);

        startTimeouts.push(startTimeout);
      }
    );

    return () => {
      startTimeouts.forEach((timeout) => {
        window.clearTimeout(timeout);
      });

      fadeTimeouts.forEach((timeout) => {
        window.clearTimeout(timeout);
      });

      intervalIds.forEach((interval) => {
        window.clearInterval(interval);
      });
    };
  }, []);

  return (
    <div
      className="floating-photos"
      aria-hidden="true"
    >
      {slots.map((slot, slotIndex) => {
        const pool =
          getPhotoPool(slot.type);

        const photo =
          pool[slot.photoIndex];

        if (!photo) {
          return null;
        }

        const isFading =
          fadingSlots.includes(slotIndex);

        return (
          <div
            key={slotIndex}
            className={`floating-photo ${slot.type} ${
              isFading ? "photo-fading" : ""
            }`}
          >
            <img
              src={photo}
              alt=""
              draggable={false}
            />
          </div>
        );
      })}
    </div>
  );
}