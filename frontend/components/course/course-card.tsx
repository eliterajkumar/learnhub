import Link from "next/link";
import { PlayCircle, User as UserIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress";
import type { Course } from "@/types";

const GRADIENTS = [
  "from-brand-400 to-brand-600",
  "from-violet-400 to-fuchsia-500",
  "from-sky-400 to-indigo-500",
  "from-emerald-400 to-teal-500",
  "from-amber-400 to-orange-500",
];

export function CourseCard({
  course,
  href,
  progress,
}: {
  course: Course;
  href: string;
  progress?: number;
}) {
  const instructor =
    typeof course.instructorId === "object" ? course.instructorId.name : "Instructor";
  const gradient = GRADIENTS[course.title.length % GRADIENTS.length];

  return (
    <Link href={href} className="group">
      <Card className="overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
        <div className={`relative flex h-36 items-center justify-center bg-gradient-to-br ${gradient}`}>
          {course.thumbnailUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={course.thumbnailUrl}
              alt={course.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <PlayCircle className="h-10 w-10 text-white/90" />
          )}
          {course.category && (
            <span className="absolute left-3 top-3 rounded-full bg-black/30 px-2.5 py-0.5 text-xs font-medium text-white backdrop-blur">
              {course.category}
            </span>
          )}
        </div>
        <div className="p-4">
          <div className="mb-2 flex items-center justify-between">
            <Badge tone={course.status === "published" ? "green" : "amber"}>
              {course.status}
            </Badge>
          </div>
          <h3 className="line-clamp-2 font-semibold leading-snug group-hover:text-brand-600">
            {course.title}
          </h3>
          <p className="mt-1 line-clamp-2 text-sm text-muted">{course.description}</p>
          <div className="mt-3 flex items-center gap-1.5 text-xs text-muted">
            <UserIcon className="h-3.5 w-3.5" />
            {instructor}
          </div>
          {progress !== undefined && (
            <div className="mt-3">
              <ProgressBar value={progress} showLabel />
            </div>
          )}
        </div>
      </Card>
    </Link>
  );
}
