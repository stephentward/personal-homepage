export function SkeletonSection() {
  return (
    <div className="animate-pulse space-y-4 py-16 px-4 max-w-3xl mx-auto">
      <div className="h-8 bg-gray-200 rounded w-1/3" />
      <div className="h-4 bg-gray-200 rounded w-full" />
      <div className="h-4 bg-gray-200 rounded w-5/6" />
      <div className="h-4 bg-gray-200 rounded w-4/6" />
    </div>
  )
}
