export function YouTubePlayer({ videoId, title }: { videoId: string; title?: string }) {
  return (
    <div className="aspect-video w-full overflow-hidden rounded-2xl border bg-black shadow-sm">
      <iframe
        className="h-full w-full"
        src={`https://www.youtube.com/embed/${videoId}`}
        title={title ?? "Lesson video"}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
}
