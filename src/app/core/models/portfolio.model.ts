export interface Project {
  id: string;
  title: string;
  slug: string;
  client?: string;
  description: string;
  results?: string;
  sector?: string;
  projectDate?: string;
  images: string[];
  coverImage?: string;
  coverImageAlt?: string;
  sortOrder: number;
  status: 'published' | 'draft';
  metaTitle?: string;
  metaDescription?: string;
  createdAt: string;
}