import type { Meta, StoryObj } from "@storybook/react-vite";
import { TrashIcon } from "@animateicons/react/lucide";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@perpix/ui/components/alert-dialog";
import { Button } from "@perpix/ui/components/button";

const meta = {
  title: "Components/AlertDialog",
  component: AlertDialog,
  decorators: [
    (Story) => (
      <div className="flex min-h-[70vh] w-full items-center justify-center p-inset-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AlertDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DeleteProjectConfirmation: Story = {
  render: () => (
    <AlertDialog>
      <AlertDialogTrigger
        render={
          <Button variant="destructive">
            <TrashIcon aria-hidden="true" />
            حذف پروژه
          </Button>
        }
      />
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>پروژه حذف شود؟</AlertDialogTitle>
          <AlertDialogDescription>
            این عملیات قابل بازگشت نیست و تمام لایه‌ها و تنظیمات بوم برای همیشه
            پاک می‌شوند.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>انصراف</AlertDialogCancel>
          <AlertDialogAction variant="destructive">حذف دائم</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
};
