"use client";

import React, {useState} from "react";
import Image from "next/image";
import {dictionary} from "@/resources/dictionary";
import {ImageLightbox} from "./image-lightbox";

export interface ImageGridProps {
  images?: string[] | string;
  urls?: string;
  baseUrl?: string;
  fileName?: string;
  range?: number[] | string;
  padLength?: number | string;
  altContext?: string;
}

export function ImageGrid(props: ImageGridProps) {
  let images: string[] = [];
  let errorMsg: string | null = null;
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  if (props.baseUrl || props.fileName || props.range) {
    if (!props.baseUrl || !props.fileName || !props.range) {
      errorMsg = dictionary.imageGrid.missingBasePathProps;
    } else if (!props.fileName.includes("[]")) {
      errorMsg = dictionary.imageGrid.missingPlaceholder;
    } else {
      let parsedRange: number[] = [];
      if (typeof props.range === "string") {
        try {
          parsedRange = JSON.parse(props.range);
        } catch {
          parsedRange = props.range
            .split(",")
            .map((n) => parseInt(n.trim(), 10))
            .filter((n) => !isNaN(n));
        }
      } else if (Array.isArray(props.range)) {
        parsedRange = props.range;
      }

      if (!Array.isArray(parsedRange) || parsedRange.length === 0) {
        errorMsg = dictionary.imageGrid.invalidRange;
      } else {
        let numbersToUse: number[] = [];
        if (parsedRange.length === 2) {
          const start = parsedRange[0];
          const end = parsedRange[1];
          if (start > end) {
            errorMsg = dictionary.imageGrid.invalidRangeOrder;
          } else {
            for (let i = start; i <= end; i++) {
              numbersToUse.push(i);
            }
          }
        } else {
          numbersToUse = parsedRange;
        }

        const padLength = typeof props.padLength === "string"
          ? parseInt(props.padLength, 10) || 0
          : (props.padLength ?? 0);

        if (!errorMsg) {
          images = numbersToUse.map((num) => {
            const formattedNum = padLength > 0 ? num.toString().padStart(padLength, "0") : num.toString();
            const name = props.fileName!.replace("[]", formattedNum);
            let resolvedBaseUrl: string = props.baseUrl!.endsWith("/") ? props.baseUrl! : `${props.baseUrl}/`;

            if (resolvedBaseUrl.startsWith("https://raw.githubusercontent.com/")) {
              const parts = resolvedBaseUrl.split("/").filter(Boolean);
              const folderName = parts[parts.length - 1];
              resolvedBaseUrl = `/image-grid/${folderName}/`;
            }

            return `${resolvedBaseUrl}${name}`;
          });
        }
      }
    }
  } else {
    let rawImages = props.images;
    if (typeof props.urls === "string") {
      rawImages = props.urls.split(",").map((u: string) => u.trim()).filter(Boolean);
    } else if (typeof rawImages === "string") {
      try {
        rawImages = JSON.parse(rawImages);
      } catch {
        rawImages = (rawImages as string).split(",").map((u: string) => u.trim()).filter(Boolean);
      }
    }
    if (Array.isArray(rawImages)) {
      images = rawImages;
    }
  }

  if (errorMsg) {
    return (
      <div className="p-4 border-2 border-red-500 rounded my-8 text-black bg-white">
        <p className="font-bold text-red-500">{dictionary.imageGrid.errorPrefix} {errorMsg}</p>
        <pre className="text-sm mt-2 overflow-auto">Props: {JSON.stringify(props, null, 2)}</pre>
      </div>
    );
  }

  if (!images || !Array.isArray(images) || images.length === 0) {
    return (
      <div className="p-4 border-2 border-red-500 rounded my-8 text-black bg-white">
        <p className="font-bold text-red-500">{dictionary.imageGrid.errorPrefix} {dictionary.imageGrid.noValidImages}</p>
        <pre className="text-sm mt-2 overflow-auto">Props: {JSON.stringify(props, null, 2)}</pre>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-8 not-prose">
        {images.map((src, idx) => (
          <div
            key={idx}
            className="relative aspect-video overflow-hidden rounded-lg bg-gray-100 cursor-pointer group"
            onClick={() => setSelectedIndex(idx)}
          >
            <Image
              width={1000}
              height={1000}
              src={src}
              alt={
                props.altContext
                  ? dictionary.imageGrid.imageAlt
                      .replace("{{context}}", props.altContext)
                      .replace("{{index}}", (idx + 1).toString())
                  : dictionary.imageGrid.fallbackAlt.replace("{{index}}", (idx + 1).toString())
              }
              className="w-full h-full object-cover !m-0 transition-transform duration-300 group-hover:scale-105 bg-white"
              loading="lazy"
            />
          </div>
        ))}
      </div>

      <ImageLightbox
        images={images}
        selectedIndex={selectedIndex}
        onSelectIndex={setSelectedIndex}
        altContext={props.altContext}
      />
    </>
  );
}
