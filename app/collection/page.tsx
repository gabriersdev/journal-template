import React from 'react';
import {getPosts} from '@/libs/mdx';
import Base from '@/components/base';
import {AppSidebar} from '@/components/app-sidebar';
import RenderVariousPosts from '@/components/render-various-posts';
import {Metadata} from 'next';
import {PageHeading} from '@/components/page-heading';
import {appConfigs} from "@/resources/resources";
import {dictionary} from "@/resources/dictionary";

export const metadata: Metadata = {
  title: `${dictionary.collection.title} | ${appConfigs["app-name"]}`,
  description: dictionary.collection.description.replace("{{count}}", getPosts().length.toString()),
};

export default function CollectionPage() {
  const posts = getPosts();

  return (
    <Base>
      <div className="flex flex-col lg:flex-row">
        <div className="w-full lg:flex-1 lg:pr-16">
          <PageHeading
            title={dictionary.collection.title}
            description={dictionary.collection.description.replace("{{count}}", posts.length.toString())}
          />

          <div className="flex flex-col mt-8">
            <RenderVariousPosts posts={posts}/>
          </div>
        </div>

        <AppSidebar/>
      </div>
    </Base>
  );
}
