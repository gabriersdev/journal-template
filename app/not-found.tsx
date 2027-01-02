import React from "react";
import {Metadata} from "next";
import Link from "next/link";
import Base from "@/components/base";
import {PageHeading} from "@/components/page-heading";
import RenderVariousPosts from "@/components/render-various-posts";
import {appConfigs} from "@/resources/resources";
import {dictionary} from "@/resources/dictionary";

export const metadata: Metadata = {
  title: `${dictionary.notFound.metadataTitle} | ${appConfigs["app-name"]}`,
  description: dictionary.notFound.metadataDescription,
};

const BLUE_DOT_CLASSES = [
  "text-blue-200",
  "text-blue-300",
  "text-blue-400",
  "text-blue-500",
  "text-blue-600",
  "text-blue-700",
  "text-blue-800",
];

function getBlueDotClass(total: number, position: number): string {
  const middle = Math.ceil(total / 2);
  const distanceFromEdge = position < middle ? position - 1 : total - position;
  const clampedIndex = Math.max(0, Math.min(distanceFromEdge, BLUE_DOT_CLASSES.length - 1));
  return BLUE_DOT_CLASSES[clampedIndex];
}

export default function NotFound() {
  const dotPositions = Array.from({length: 15}, (_, i) => i + 1);
  const middlePosition = Math.ceil(dotPositions.length / 2);

  return (
    <Base>
      <PageHeading
        title={dictionary.notFound.title}
        description={dictionary.notFound.error}
      />

      <h2 className="text-2xl md:text-3xl lg:text-4xl font-medium mb-2 text-blue-700">
        {dictionary.notFound.possibility}{" "}
        <b>{dictionary.notFound.contentUnavailable}</b>{" "}
        {dictionary.notFound.contentMoved}{" "}
        <Link href="/" className="underline">
          <b>{dictionary.notFound.continueExploring}</b>
        </Link>.
      </h2>

      <section className="mt-12">
        {dotPositions.map((position) => (
          <div key={position}>
            {position === middlePosition ? (
              dictionary.notFound.error
            ) : (
              <span className={`block ${getBlueDotClass(dotPositions.length, position)}`}>.</span>
            )}
          </div>
        ))}
      </section>

      <section className="mt-16 mb-12">
        <span className="font-medium text-blue-700">
          {dictionary.notFound.latestPosts}
        </span>

        <RenderVariousPosts limit={5}/>
      </section>
    </Base>
  );
}
