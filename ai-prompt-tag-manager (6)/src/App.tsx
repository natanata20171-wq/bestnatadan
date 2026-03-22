import React, { useState, useEffect, useRef } from 'react';
import { ExternalLink, Loader2, X, ChevronLeft, ChevronRight } from 'lucide-react';

interface Post {
  id: number;
  file_url?: string;
  large_file_url?: string;
  preview_file_url?: string;
  tag_string_artist: string;
  tag_string: string;
}

const PostCard: React.FC<{ post: Post, onClick: () => void, showArtist?: boolean }> = ({ post, onClick, showArtist = true }) => {
  const [loaded, setLoaded] = useState(false);

  return (
    <div 
      className="break-inside-avoid rounded-2xl overflow-hidden cursor-pointer bg-[#141420] group relative mb-4 transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_15px_rgba(167,139,250,0.3)]"
      onClick={onClick}
    >
      {!loaded && <div className="absolute inset-0 bg-[#1a1a2e] animate-pulse" />}
      <img 
        src={post.preview_file_url || post.file_url} 
        alt="Post" 
        className={`w-full object-cover transition-all duration-500 group-hover:scale-105 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        loading="lazy"
        onLoad={() => setLoaded(true)}
      />
      {showArtist && (
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4 pointer-events-none">
          <span className="text-white text-lg font-heading font-semibold truncate">
            {post.tag_string_artist ? post.tag_string_artist.split(' ')[0].replace(/_/g, ' ') : 'Unknown Artist'}
          </span>
        </div>
      )}
    </div>
  );
};

const PostModal = ({ 
  post, 
  onClose, 
  onArtistClick,
  onTagClick,
  onPrev,
  onNext,
  hasPrev,
  hasNext
}: { 
  post: Post, 
  onClose: () => void, 
  onArtistClick?: (artistName: string) => void,
  onTagClick?: (tag: string) => void,
  onPrev?: () => void,
  onNext?: () => void,
  hasPrev?: boolean,
  hasNext?: boolean
}) => {
  const [artistCount, setArtistCount] = useState<number | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const artistName = post.tag_string_artist ? post.tag_string_artist.split(' ')[0] : null;

  useEffect(() => {
    setIsVisible(true);
    return () => setIsVisible(false);
  }, []);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(onClose, 300);
  };

  const artistTags = post.tag_string_artist ? post.tag_string_artist.split(' ') : [];
  const displayTags = post.tag_string.split(' ')
    .filter(tag => !artistTags.includes(tag))
    .slice(0, 8);

  useEffect(() => {
    if (artistName) {
      const cached = sessionStorage.getItem(`artist_count_${artistName}`);
      if (cached) {
        setArtistCount(parseInt(cached, 10));
        return;
      }

      fetch(`https://danbooru.donmai.us/tags.json?search[name]=${encodeURIComponent(artistName)}&search[category]=1`)
        .then(res => res.json())
        .then(data => {
          if (data && data.length > 0) {
            const count = data[0].post_count;
            setArtistCount(count);
            sessionStorage.setItem(`artist_count_${artistName}`, count.toString());
          }
        });
    }
  }, [artistName]);

  return (
    <div 
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-md transition-opacity duration-300 ${isVisible ? 'opacity-100' : 'opacity-0'}`} 
      onClick={handleClose}
    >
      <div 
        className={`relative max-h-[90vh] w-full max-w-5xl rounded-3xl border border-white/10 bg-[#141420] overflow-hidden shadow-2xl flex flex-col md:flex-row transition-all duration-300 transform ${isVisible ? 'translate-y-0 scale-100' : 'translate-y-8 scale-95'}`} 
        onClick={e => e.stopPropagation()}
      >
        <button onClick={handleClose} className="absolute right-4 top-4 z-10 rounded-full bg-black/50 p-2 text-white hover:bg-black/80 transition-colors">
          <X className="h-5 w-5" />
        </button>
        
        <div className="flex-1 bg-[#0a0a0f] flex items-center justify-center min-h-[300px] md:min-h-[500px] relative group">
          {hasPrev && onPrev && (
            <button 
              onClick={(e) => { e.stopPropagation(); onPrev(); }}
              className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-3 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/80 z-10"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
          )}
          
          <img 
            src={post.large_file_url || post.file_url || post.preview_file_url} 
            alt="Post" 
            className="max-h-[90vh] max-w-full object-contain"
          />

          {hasNext && onNext && (
            <button 
              onClick={(e) => { e.stopPropagation(); onNext(); }}
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-3 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/80 z-10"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          )}
        </div>
        
        <div className="w-full md:w-80 p-6 flex flex-col border-t md:border-t-0 md:border-l border-white/10 overflow-y-auto">
          <div className="mb-6">
            <h2 
              className={`font-heading text-2xl font-bold text-white mb-1 ${onArtistClick && artistName ? 'cursor-pointer hover:text-purple-400 transition-colors' : ''}`}
              onClick={() => {
                if (onArtistClick && artistName) onArtistClick(artistName);
              }}
            >
              {artistName ? artistName.replace(/_/g, ' ') : 'Unknown Artist'}
            </h2>
            {artistCount !== null && (
              <p className="font-mono text-sm text-gray-400">
                {artistCount.toLocaleString()} posts
              </p>
            )}
          </div>

          <div className="mb-6">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 font-mono">Tags</h3>
            <div className="flex flex-wrap gap-2">
              {displayTags.map(tag => (
                <button
                  key={tag}
                  onClick={() => onTagClick && onTagClick(tag)}
                  className="px-3 py-1.5 bg-[#1a1a2e] hover:bg-purple-600 text-gray-300 hover:text-white rounded-md text-xs transition-colors font-mono"
                >
                  {tag.replace(/_/g, ' ')}
                </button>
              ))}
            </div>
          </div>
          
          <div className="mt-auto pt-6">
            <a 
              href={`https://danbooru.donmai.us/posts/${post.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center rounded-xl bg-purple-600 px-4 py-3 font-heading font-bold text-white transition-colors hover:bg-purple-700"
            >
              View on Danbooru
              <ExternalLink className="ml-2 h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

const ArtistGalleryModal = ({ artistName, onClose, safeMode }: { artistName: string, onClose: () => void, safeMode: boolean }) => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [artistCount, setArtistCount] = useState<number | null>(null);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [selectedArtist, setSelectedArtist] = useState<string | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  const scrollY = useRef(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsVisible(true);
    return () => setIsVisible(false);
  }, []);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(onClose, 300);
  };

  const [colCount, setColCount] = useState(4);
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      if (width < 768) setColCount(2);
      else if (width < 1024) setColCount(3);
      else setColCount(4);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const cached = sessionStorage.getItem(`artist_count_${artistName}`);
    if (cached) {
      setArtistCount(parseInt(cached, 10));
    } else {
      fetch(`https://danbooru.donmai.us/tags.json?search[name]=${encodeURIComponent(artistName)}&search[category]=1`)
        .then(res => res.json())
        .then(data => {
          if (data && data.length > 0) {
            const count = data[0].post_count;
            setArtistCount(count);
            sessionStorage.setItem(`artist_count_${artistName}`, count.toString());
          }
        });
    }
  }, [artistName]);

  useEffect(() => {
    setLoading(true);
    fetch(`https://danbooru.donmai.us/posts.json?tags=${encodeURIComponent(artistName)}&limit=20&page=${page}`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          if (scrollContainerRef.current) {
            scrollY.current = scrollContainerRef.current.scrollTop;
          }
          setPosts(prev => {
            const existingIds = new Set(prev.map(p => p.id));
            const newPosts = data.filter((p: any) => (p.file_url || p.preview_file_url) && (!safeMode || p.rating === 'g') && !existingIds.has(p.id));
            return [...prev, ...newPosts];
          });
        }
        setLoading(false);
      })
      .catch(e => {
        console.error(e);
        setLoading(false);
      });
  }, [artistName, page, safeMode]);

  useEffect(() => {
    if (page > 1 && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo(0, scrollY.current);
    }
  }, [posts]);

  return (
    <div 
      className={`fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-md transition-opacity duration-300 ${isVisible ? 'opacity-100' : 'opacity-0'}`} 
      onClick={handleClose}
    >
      <div 
        className={`relative h-[90vh] w-full max-w-6xl rounded-3xl border border-white/10 bg-[#0a0a0f] overflow-hidden shadow-2xl flex flex-col transition-all duration-300 transform ${isVisible ? 'translate-y-0 scale-100' : 'translate-y-8 scale-95'}`} 
        onClick={e => e.stopPropagation()}
      >
        <button onClick={handleClose} className="absolute right-4 top-4 z-20 rounded-full bg-black/50 p-2 text-white hover:bg-black/80 transition-colors">
          <X className="h-5 w-5" />
        </button>

        {/* Banner */}
        <div className="relative h-48 md:h-64 shrink-0 overflow-hidden bg-[#141420]">
          {posts.length > 0 && (
            <img 
              src={posts[0].large_file_url || posts[0].file_url || posts[0].preview_file_url} 
              alt="Banner" 
              className="absolute inset-0 w-full h-full object-cover blur-xl opacity-50 scale-110"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0f] via-[#0a0a0f]/60 to-transparent" />
          <div className="absolute bottom-0 left-0 p-8 w-full">
            <h2 className="font-heading text-4xl md:text-5xl font-bold text-white mb-2 drop-shadow-lg">
              {artistName.replace(/_/g, ' ')}
            </h2>
            {artistCount !== null && (
              <p className="font-mono text-sm md:text-base text-gray-300 drop-shadow-md">
                {artistCount.toLocaleString()} posts
              </p>
            )}
          </div>
        </div>

        <div ref={scrollContainerRef} className="flex-1 overflow-y-auto p-6">
          {posts.length === 0 && loading ? (
            <div className="flex-1 flex items-center justify-center min-h-[50vh]">
              <Loader2 className="h-12 w-12 animate-spin text-indigo-500" />
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${colCount}, 1fr)`, gap: '1rem' }}>
              {Array.from({ length: colCount }).map((_, colIndex) => (
                <div key={colIndex} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {posts.filter((_, i) => i % colCount === colIndex).map(post => (
                    <PostCard 
                      key={post.id} 
                      post={post} 
                      onClick={() => setSelectedPost(post)} 
                      showArtist={false}
                    />
                  ))}
                </div>
              ))}
            </div>
          )}
          
          {posts.length > 0 && (
            <div className="mt-8 flex justify-center pb-8">
              {loading ? (
                <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
              ) : (
                <button 
                  onClick={() => setPage(p => p + 1)}
                  className="rounded-lg bg-indigo-600 px-6 py-3 font-heading font-bold text-white transition-colors hover:bg-indigo-700"
                >
                  Load More
                </button>
              )}
            </div>
          )}
        </div>
      </div>
      
      {selectedPost && (
        <PostModal 
          post={selectedPost} 
          onClose={() => setSelectedPost(null)} 
          onArtistClick={(name) => {
            setSelectedPost(null);
            setTimeout(() => setSelectedArtist(name), 100);
          }}
          onPrev={() => {
            const idx = posts.findIndex(p => p.id === selectedPost.id);
            if (idx > 0) setSelectedPost(posts[idx - 1]);
          }}
          onNext={() => {
            const idx = posts.findIndex(p => p.id === selectedPost.id);
            if (idx < posts.length - 1) setSelectedPost(posts[idx + 1]);
          }}
          hasPrev={posts.findIndex(p => p.id === selectedPost?.id) > 0}
          hasNext={posts.findIndex(p => p.id === selectedPost?.id) < posts.length - 1}
        />
      )}

      {selectedArtist && (
        <ArtistGalleryModal 
          artistName={selectedArtist} 
          onClose={() => setSelectedArtist(null)} 
          safeMode={safeMode}
        />
      )}
    </div>
  );
};

const FILTERS = [
  { label: 'Cute/Moe', tag: 'chibi' },
  { label: 'Sketch', tag: 'sketch' },
  { label: 'Watercolor', tag: 'watercolor_(medium)' },
  { label: 'Monochrome', tag: 'monochrome' },
  { label: 'Detailed', tag: 'absurdres' },
  { label: 'Manga', tag: 'comic' },
  { label: 'Soft', tag: 'simple_background' },
  { label: 'Dark', tag: 'dark_background' },
  { label: 'Colorful', tag: 'colored_pencil_(medium)' },
  { label: 'Portrait', tag: 'upper_body' },
];

const FeedTab = ({ 
  showFilters, 
  selectedFilters, 
  setSelectedFilters,
  safeMode
}: { 
  showFilters: boolean,
  selectedFilters: string[],
  setSelectedFilters: React.Dispatch<React.SetStateAction<string[]>>,
  safeMode: boolean
}) => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [selectedArtist, setSelectedArtist] = useState<string | null>(null);
  const [newPostsCount, setNewPostsCount] = useState(0);
  const [sortOrder, setSortOrder] = useState('latest');
  
  const loaderRef = useRef<HTMLDivElement>(null);
  const isFetching = useRef(false);
  const latestPostId = useRef<number>(0);
  const scrollY = useRef(0);
  const currentTags = useRef<string>('');

  const [colCount, setColCount] = useState(5);
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      if (width < 768) setColCount(2);
      else if (width < 1024) setColCount(3);
      else if (width < 1280) setColCount(4);
      else setColCount(5);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    let tagsArray = [...selectedFilters];
    if (sortOrder === 'popular' && !tagsArray.includes('order:rank')) {
      tagsArray.push('order:rank');
    }
    currentTags.current = tagsArray.join(' ');
  }, [selectedFilters, sortOrder]);

  const fetchPosts = async (pageNum: number, isRefresh = false, filters: string[] = selectedFilters, sort = sortOrder, isSafe = safeMode) => {
    isFetching.current = true;
    try {
      let tagsArray = [...filters];
      if (sort === 'popular' && !tagsArray.includes('order:rank')) {
        tagsArray.push('order:rank');
      }

      const tags = tagsArray.join(' ');
      let validPosts = [];
      const limit = isSafe ? 60 : 20;

      if (sort === 'random') {
        const maxPage = tags ? 50 : 200;
        const p1 = Math.floor(Math.random() * maxPage) + 1;
        const p2 = Math.floor(Math.random() * maxPage) + 1;
        const url1 = tags 
          ? `https://danbooru.donmai.us/posts.json?tags=${encodeURIComponent(tags)}&limit=${limit}&page=${p1}`
          : `https://danbooru.donmai.us/posts.json?limit=${limit}&page=${p1}`;
        const url2 = tags 
          ? `https://danbooru.donmai.us/posts.json?tags=${encodeURIComponent(tags)}&limit=${limit}&page=${p2}`
          : `https://danbooru.donmai.us/posts.json?limit=${limit}&page=${p2}`;
          
        const [res1, res2] = await Promise.all([fetch(url1), fetch(url2)]);
        const data1 = await res1.json();
        const data2 = await res2.json();
        
        let combined: any[] = [];
        if (Array.isArray(data1)) combined = combined.concat(data1);
        if (Array.isArray(data2)) combined = combined.concat(data2);
        
        combined = combined.sort(() => Math.random() - 0.5);
        validPosts = combined
          .filter((p: any) => (p.file_url || p.preview_file_url) && (!isSafe || p.rating === 'g'))
          .slice(0, 20);
      } else {
        const url = tags 
          ? `https://danbooru.donmai.us/posts.json?tags=${encodeURIComponent(tags)}&limit=${limit}&page=${pageNum}`
          : `https://danbooru.donmai.us/posts.json?limit=${limit}&page=${pageNum}`;
          
        const res = await fetch(url);
        const data = await res.json();
        
        if (!Array.isArray(data)) {
          console.error('Invalid data received:', data);
          return;
        }
        
        validPosts = data
          .filter((p: any) => (p.file_url || p.preview_file_url) && (!isSafe || p.rating === 'g'))
          .slice(0, 20);
      }

      if (validPosts.length === 0 && sort === 'random') {
        // retry with page 1
        const fallbackUrl = tags
          ? `https://danbooru.donmai.us/posts.json?tags=${encodeURIComponent(tags)}&limit=${limit}&page=1`
          : `https://danbooru.donmai.us/posts.json?limit=${limit}&page=1`;
        const fallbackRes = await fetch(fallbackUrl);
        const fallbackData = await fallbackRes.json();
        if (Array.isArray(fallbackData)) {
          validPosts = fallbackData
            .filter((p: any) => (p.file_url || p.preview_file_url) && (!isSafe || p.rating === 'g'))
            .slice(0, 20);
        }
      }
      
      scrollY.current = window.scrollY;
      
      if (isRefresh) {
        setPosts(validPosts);
      } else {
        setPosts(prev => {
          const existingIds = new Set(prev.map(p => p.id));
          const newPosts = validPosts.filter((p: any) => !existingIds.has(p.id));
          return [...prev, ...newPosts];
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      isFetching.current = false;
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
    setPosts([]);
    setLoading(true);
    fetchPosts(1, true, selectedFilters, sortOrder, safeMode);
  }, [selectedFilters, sortOrder, safeMode]);

  useEffect(() => {
    if (page !== 1) {
      fetchPosts(page, false, selectedFilters, sortOrder, safeMode);
    }
  }, [page]);

  const toggleFilter = (tag: string) => {
    setSelectedFilters(prev => {
      if (prev.includes(tag)) return prev.filter(t => t !== tag);
      return [...prev, tag];
    });
  };

  const clearFilters = () => {
    setSelectedFilters([]);
  };

  useEffect(() => {
    if (posts.length > 0) {
      latestPostId.current = posts[0].id;
    }
    if (page > 1) {
      window.scrollTo(0, scrollY.current);
    }
  }, [posts]);

  // Infinite scroll
  useEffect(() => {
    const target = loaderRef.current;
    if (!target) return;
    
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !isFetching.current && posts.length > 0) {
        setPage(p => p + 1);
      }
    }, { rootMargin: '200px', threshold: 0 });
    
    observer.observe(target);
    return () => observer.disconnect();
  }, [posts.length]);

  // Auto refresh check
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const tags = currentTags.current;
        const url = tags 
          ? `https://danbooru.donmai.us/posts.json?tags=${encodeURIComponent(tags)}&limit=20&page=1`
          : `https://danbooru.donmai.us/posts.json?limit=20&page=1`;
          
        const res = await fetch(url);
        const data = await res.json();
        if (!Array.isArray(data)) return;
        
        const validPosts = data.filter((p: any) => (p.file_url || p.preview_file_url) && (!safeMode || p.rating === 'g'));
        
        if (latestPostId.current > 0) {
          const newCount = validPosts.findIndex((p: any) => p.id === latestPostId.current);
          if (newCount > 0) {
            setNewPostsCount(newCount);
          } else if (newCount === -1) {
            setNewPostsCount(20); // More than 20 new posts
          }
        }
      } catch (e) {
        console.error(e);
      }
    }, 5 * 60 * 1000); // 5 minutes
    
    return () => clearInterval(interval);
  }, [safeMode]);

  const handleRefresh = () => {
    setNewPostsCount(0);
    setPage(1);
    setLoading(true);
    fetchPosts(1, true, selectedFilters, sortOrder, safeMode);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex">
      {/* Left Sidebar (Always visible) */}
      <div className="w-56 shrink-0 p-4 border-r border-white/5 hidden md:block sticky top-24 h-[calc(100vh-6rem)] overflow-y-auto">
        <div className="space-y-6">
          {/* Sort Order */}
          <div>
            <h3 className="text-[10px] text-gray-600 uppercase tracking-widest mb-3 font-mono">Sort Order</h3>
            <div className="flex gap-1 bg-[#0a0a0f] rounded-lg p-1 border border-white/5">
              {['Latest', 'Popular', 'Random'].map(order => (
                <button
                  key={order}
                  onClick={() => setSortOrder(order.toLowerCase())}
                  className={`flex-1 py-1.5 text-xs rounded-md font-mono transition-all ${
                    sortOrder === order.toLowerCase()
                      ? 'bg-[#1e1e2e] text-white border border-white/10'
                      : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  {order}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Feed */}
      <div className="flex-1 p-6 relative">
        {/* Style Filters Panel (Above feed) */}
        {showFilters && (
          <div className="mb-6 p-5 bg-[#141420] rounded-xl border border-white/5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Styles</h3>
              {selectedFilters.length > 0 && (
                <button onClick={clearFilters} className="text-xs text-purple-400 hover:text-purple-300">
                  Clear all
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {FILTERS.map(f => {
                const isActive = selectedFilters.includes(f.tag);
                return (
                  <button
                    key={f.tag}
                    onClick={() => toggleFilter(f.tag)}
                    className={`text-xs px-3 py-1 rounded-full border transition-all ${
                      isActive 
                        ? 'border-indigo-500/50 text-indigo-300 bg-indigo-500/10' 
                        : 'border-white/10 text-gray-500 hover:text-gray-300 hover:border-white/20'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
        {newPostsCount > 0 && (
          <div className="sticky top-24 z-30 flex justify-center mb-6">
            <button 
              onClick={handleRefresh}
              className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-2 rounded-full font-bold shadow-lg transition-transform hover:scale-105 flex items-center"
            >
              {newPostsCount} new posts available — click to refresh
            </button>
          </div>
        )}

        {posts.length === 0 && loading ? (
          <div className="flex-1 flex items-center justify-center min-h-[50vh]">
            <Loader2 className="h-12 w-12 animate-spin text-indigo-500" />
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${colCount}, 1fr)`, gap: '1rem' }}>
            {Array.from({ length: colCount }).map((_, colIndex) => (
              <div key={colIndex} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {posts.filter((_, i) => i % colCount === colIndex).map(post => (
                  <PostCard 
                    key={post.id} 
                    post={post} 
                    onClick={() => setSelectedPost(post)} 
                  />
                ))}
              </div>
            ))}
          </div>
        )}
        
        <div ref={loaderRef} className="py-16 flex justify-center">
          {loading && <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />}
        </div>
        
        {selectedPost && (
          <PostModal 
            post={selectedPost} 
            onClose={() => setSelectedPost(null)} 
            onArtistClick={(artistName) => {
              setSelectedPost(null);
              setTimeout(() => setSelectedArtist(artistName), 100);
            }}
            onTagClick={(tag) => {
              setSelectedPost(null);
              if (!selectedFilters.includes(tag)) {
                setSelectedFilters([...selectedFilters, tag]);
              }
            }}
            onPrev={() => {
              const idx = posts.findIndex(p => p.id === selectedPost.id);
              if (idx > 0) setSelectedPost(posts[idx - 1]);
            }}
            onNext={() => {
              const idx = posts.findIndex(p => p.id === selectedPost.id);
              if (idx < posts.length - 1) setSelectedPost(posts[idx + 1]);
            }}
            hasPrev={posts.findIndex(p => p.id === selectedPost?.id) > 0}
            hasNext={posts.findIndex(p => p.id === selectedPost?.id) < posts.length - 1}
          />
        )}

        {selectedArtist && (
          <ArtistGalleryModal 
            artistName={selectedArtist} 
            onClose={() => setSelectedArtist(null)} 
            safeMode={safeMode}
          />
        )}
      </div>
    </div>
  );
};

export default function App() {
  const [showFilters, setShowFilters] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [headerSearch, setHeaderSearch] = useState('');
  const [safeMode, setSafeMode] = useState(() => 
    localStorage.getItem('nata_safe_mode') !== 'false'
  );

  const toggleSafeMode = () => {
    const next = !safeMode;
    setSafeMode(next);
    localStorage.setItem('nata_safe_mode', String(next));
  };

  const handleHeaderSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && headerSearch.trim()) {
      const tag = headerSearch.trim().toLowerCase();
      if (!selectedFilters.includes(tag)) {
        setSelectedFilters([...selectedFilters, tag]);
      }
      setHeaderSearch('');
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-gray-200 font-sans">
      <header className="sticky top-0 z-40 bg-[#0a0a0f]/70 backdrop-blur-xl relative">
        <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-purple-500 via-pink-500 to-purple-500 bg-[length:200%_auto] animate-[gradient_3s_linear_infinite]"></div>
        <div className="mx-auto max-w-7xl px-6 py-4 flex items-center justify-between">
          <h1 className="font-heading text-2xl font-bold text-white tracking-tight">
            Nata<span className="bg-gradient-to-r from-purple-400 to-pink-400 text-transparent bg-clip-text">Gallery</span>
          </h1>
          
          <div className="flex items-center gap-4">
            <div className="relative hidden sm:block">
              <input 
                type="text"
                placeholder="Search tags..."
                value={headerSearch}
                onChange={e => setHeaderSearch(e.target.value)}
                onKeyDown={handleHeaderSearch}
                className="bg-[#141420] border border-white/10 rounded-full py-1.5 px-4 text-sm text-white focus:outline-none focus:border-purple-500 focus:shadow-[0_0_10px_rgba(167,139,250,0.2)] transition-all w-48 placeholder:text-gray-500"
              />
            </div>
            <button onClick={toggleSafeMode}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono border border-white/10 text-gray-400 hover:text-white transition-colors">
              <span className={`w-2 h-2 rounded-full ${safeMode ? 'bg-green-400' : 'bg-red-400'}`} />
              {safeMode ? 'Safe' : '18+'}
            </button>
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className="px-3 py-1.5 rounded-full text-xs font-mono border border-white/10 text-gray-400 hover:text-white hover:border-white/30 transition-colors"
            >
              Filters {selectedFilters.length > 0 && `(${selectedFilters.length})`}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl">
        <FeedTab 
          showFilters={showFilters} 
          selectedFilters={selectedFilters}
          setSelectedFilters={setSelectedFilters}
          safeMode={safeMode}
        />
      </main>
    </div>
  );
}
