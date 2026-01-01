import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { FileText, PlusCircle, Package, Image as ImageIcon, ExternalLink, ChevronDown, PenTool } from 'lucide-react';

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="pb-12 min-h-screen border-r bg-card w-64 hidden md:block fixed left-0 top-0">
      <div className="space-y-4 py-4">
        <div className="px-3 py-2">
          <h2 className="mb-2 px-4 text-xl font-semibold tracking-tight text-primary font-headline">
            Project BLUE
          </h2>
          <div className="space-y-4">
            <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2 flex items-center px-4">
                    <FileText className="mr-2 h-3 w-3" /> Details
                </h3>
                <div className="space-y-1">
                    <Link href="/new-listing?tab=upload">
                        <Button variant={pathname === '/new-listing' ? 'secondary' : 'ghost'} className="w-full justify-start text-sm">
                            1. Upload Photos
                        </Button>
                    </Link>
                    <Link href="/new-listing?tab=details">
                        <Button variant="ghost" className="w-full justify-start text-sm">
                            2. Item Details
                        </Button>
                    </Link>
                </div>
            </div>

            <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2 flex items-center px-4">
                    <PenTool className="mr-2 h-3 w-3" /> Description
                </h3>
                <div className="space-y-1">
                    <Link href="/new-listing?tab=listing">
                        <Button variant="ghost" className="w-full justify-start text-sm">
                            1. Listing
                        </Button>
                    </Link>
                        <Button variant={pathname === '/disclaimer' ? 'secondary' : 'ghost'} className="w-full justify-start text-sm">
                        </Button>
                    </Link>
                </div>
            </div>
          </div>
        </div>
        <div className="px-3 py-2">
          <h2 className="mb-2 px-4 text-lg font-semibold tracking-tight text-muted-foreground">
            External Tools
          </h2>
          <div className="space-y-1">
             <a href="https://tools.joinflyp.com/my-items" target="_blank" rel="noopener noreferrer">
                <Button variant="ghost" className="w-full justify-start">
                    <Package className="mr-2 h-4 w-4" />
                    Flyp Dashboard
                    <ExternalLink className="ml-auto h-3 w-3 opacity-50" />
                </Button>
            </a>
             <a href="https://photos.google.com" target="_blank" rel="noopener noreferrer">
                <Button variant="ghost" className="w-full justify-start">
                    <ImageIcon className="mr-2 h-4 w-4" />
                    Google Photos
                    <ExternalLink className="ml-auto h-3 w-3 opacity-50" />
                </Button>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
