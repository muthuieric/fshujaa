import Page from "@/components/layout/Page";
import CreateCourseForm from "@/components/courses/CreateCourseForm"
import { db } from "@/lib/db"

// Read the database on every visit, not once at build time
export const dynamic = "force-dynamic";

const CreateCoursePage = async () => {
  const categories = await db.category.findMany({
    orderBy: {
      name: "asc"
    },
    include: {
      subCategories: true
    }
  })

  return (
    <Page
      title="Create a course"
      description="Start with the basics. You can change all of this later."
      back={{ href: "/instructor/courses", label: "My courses" }}
      narrow
    >
      <CreateCourseForm categories={categories.map((category) => ({
        label: category.name,
        value: category.id,
        subCategories: category.subCategories.map((subcategory) => ({
          label: subcategory.name,
          value: subcategory.id
        }))
      }))} />
    </Page>
  )
}

export default CreateCoursePage
