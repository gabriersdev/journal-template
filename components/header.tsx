import Link from 'next/link';
import {getPosts} from '@/libs/mdx';
import {SearchModal} from './search-modal';
import {HeaderNav} from './header-nav';
import {appConfigs} from "@/resources/resources";
import {dictionary} from "@/resources/dictionary";

export function Header() {
  const posts = getPosts();

  return (
    <header className="border-b border-gray-100">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="flex items-center justify-between h-20">
          {/* Left search trigger */}
          <div className="w-1/3 flex items-center">
            <SearchModal posts={posts}/>
          </div>

          {/* Logo */}
          <div className="w-1/3 text-center">
            <Link href="/" className="text-2xl font-bold tracking-tight text-black">
              {appConfigs["app-name"]}
            </Link>
          </div>

          {/* Right actions */}
          <div className="w-1/3 invisible md:visible md:flex justify-end items-center space-x-4">
            <Link
              href="/subscribe"
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold uppercase px-5 py-2.5 rounded-full transition-colors"
            >
              {dictionary.header.subscribe}
            </Link>
          </div>
        </div>

        {/* Bottom Navigation */}
        <HeaderNav/>
      </div>
    </header>
  );
}
