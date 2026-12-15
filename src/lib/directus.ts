import { createDirectus, rest } from "@directus/sdk";
import { PUBLIC_DIRECTUS_URL } from "astro:env/client";
import dns from "node:dns";

dns.setDefaultResultOrder("ipv4first");

type Global = {
    title: string;
    description: string;
    name: string
};

type Author = {
    name: string;
};

type Category = {
    name: string;
};

type Page = {
    title: string;
    content: string;
    slug: string;
};

export type Post = {
    image: string;
    title: string;
    author: Author;
    content: string;
    published_date: string;
    slug: string;
    excerpt: string;
    category: Category
};

type Schema = {
    posts: Post[];
    global: Global;
    pages: Page[];
};

const directus = createDirectus<Schema>(PUBLIC_DIRECTUS_URL || "http://localhost:8055").with(rest());

export default directus;
