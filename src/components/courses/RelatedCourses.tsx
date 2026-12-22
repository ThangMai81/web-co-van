// RelatedCourses.tsx
import RelatedCourseCard from "./RelatedCourseCard";
import type { RelatedCourse } from "@/types/course";

export default function RelatedCourses({
  courses,
}: {
  courses: RelatedCourse[];
}) {
  const hasSingleCourse = courses.length === 1;

  return (
    <section>
      <h2 className="mb-5 font-editorial text-3xl font-bold text-blue">
        Khóa học khác
      </h2>
      <div
        className={`grid grid-cols-1 gap-4 sm:gap-6 ${hasSingleCourse ? "sm:grid-cols-2 lg:grid-cols-1" : "sm:grid-cols-3"}`}
      >
        {courses.map((course) => (
          <div
            key={course._id}
            className={
              hasSingleCourse ? "lg:mx-auto lg:w-full lg:max-w-[20rem]" : ""
            }
          >
            <RelatedCourseCard course={course} />
          </div>
        ))}
      </div>
    </section>
  );
}
