import { SearchProvider } from './_components/SearchProvider';

export default function SearchLayout({ children }: LayoutProps<'/search'>) {
  return <SearchProvider>{children}</SearchProvider>;
}
