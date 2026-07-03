interface ImageRendererProps {
  src?: string;
  alt?: string;
  width?: string;
  height?: string;
}

export function ImageRenderer({ src, alt = 'Image', width = '200px', height = 'auto' }: ImageRendererProps) {
  if (!src) {
    return (
      <div
        className="flex items-center justify-center rounded-md bg-muted text-muted-foreground"
        style={{ width, height: height === 'auto' ? '150px' : height }}
      >
        <div className="text-center">
          <svg className="mx-auto h-8 w-8 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span className="text-xs">{alt}</span>
        </div>
      </div>
    );
  }
  return <img src={src} alt={alt} style={{ width, height }} className="rounded-md" />;
}
