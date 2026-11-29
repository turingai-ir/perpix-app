import { useMemo, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { TrayIcon } from "@phosphor-icons/react";
import { Avatar } from "@perpix/ui/components/avatar";
import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { Checkbox } from "@perpix/ui/components/checkbox";
import { Progress } from "@perpix/ui/components/progress";
import {
  DataTable,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableEmpty,
  TableFooter,
  TableHead,
  TableHeader,
  TableLoading,
  TablePagination,
  TableRow,
  TableToolbar,
  type TableColumn,
  type TableSortDirection,
} from "@perpix/ui/components/table";

const meta: Meta<typeof Table> = {
  title: "PerPix/Data/Table",
  component: Table,
  tags: ["autodocs"],
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "plain", "glass"],
    },
    density: {
      control: "select",
      options: ["compact", "default", "comfortable"],
    },
    striped: { control: "boolean" },
    stickyHeader: { control: "boolean" },
  },
  decorators: [
    (Story) => (
      <div className="mx-auto w-full max-w-3xl">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Table>;

const SAMPLE_JOBS = [
  {
    id: "PRX-1042",
    title: "زیرنویس ریلز معرفی محصول",
    duration: "۰۰:۴۸",
    credits: 120,
    status: "تکمیل‌شده",
    statusVariant: "success" as const,
  },
  {
    id: "PRX-1043",
    title: "پادکست فناوری قسمت ۱۴",
    duration: "۱۲:۱۵",
    credits: 450,
    status: "در حال پردازش",
    statusVariant: "tinted" as const,
  },
  {
    id: "PRX-1044",
    title: "ویدیوی آموزشی هوش مصنوعی",
    duration: "۰۴:۲۰",
    credits: 240,
    status: "تکمیل‌شده",
    statusVariant: "success" as const,
  },
  {
    id: "PRX-1045",
    title: "تیزر تبلیغاتی تابستان",
    duration: "۰۰:۳۰",
    credits: 90,
    status: "ناموفق",
    statusVariant: "destructive" as const,
  },
];

export const Playground: Story = {
  args: {
    variant: "default",
    density: "default",
    striped: false,
    stickyHeader: false,
  },
  render: (args) => (
    <Table {...args}>
      <TableHeader>
        <TableRow>
          <TableHead>شناسه</TableHead>
          <TableHead>عنوان پروژه</TableHead>
          <TableHead align="center">مدت</TableHead>
          <TableHead align="end">اعتبار</TableHead>
          <TableHead align="end">وضعیت</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {SAMPLE_JOBS.map((job) => (
          <TableRow key={job.id}>
            <TableCell numeric className="font-medium text-muted-foreground">
              {job.id}
            </TableCell>
            <TableCell className="font-medium">{job.title}</TableCell>
            <TableCell align="center" numeric>
              {job.duration}
            </TableCell>
            <TableCell align="end" numeric>
              {job.credits.toLocaleString("fa-IR")}
            </TableCell>
            <TableCell align="end">
              <Badge variant={job.statusVariant} size="sm" dot>
                {job.status}
              </Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={3}>جمع کل اعتبار مصرفی</TableCell>
          <TableCell align="end" numeric>
            {(900).toLocaleString("fa-IR")}
          </TableCell>
          <TableCell />
        </TableRow>
      </TableFooter>
      <TableCaption>فهرست آخرین پردازش‌های ویدیو و زیرنویس</TableCaption>
    </Table>
  ),
};

function SortableSelectableDemo() {
  const [sortDir, setSortDir] = useState<TableSortDirection>("desc");
  const [selectedId, setSelectedId] = useState<string>("PRX-1043");

  const sortedJobs = useMemo(() => {
    if (!sortDir) return SAMPLE_JOBS;
    return [...SAMPLE_JOBS].sort((a, b) =>
      sortDir === "asc" ? a.credits - b.credits : b.credits - a.credits,
    );
  }, [sortDir]);

  const toggleSort = () => {
    setSortDir((prev) =>
      prev === "asc" ? "desc" : prev === "desc" ? null : "asc",
    );
  };

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>پروژه</TableHead>
          <TableHead align="center">مدت</TableHead>
          <TableHead
            align="end"
            sortable
            sortDirection={sortDir}
            onSort={toggleSort}
          >
            اعتبار مصرفی
          </TableHead>
          <TableHead align="end">وضعیت</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sortedJobs.map((job) => (
          <TableRow
            key={job.id}
            interactive
            selected={selectedId === job.id}
            onClick={() => setSelectedId(job.id)}
          >
            <TableCell className="font-medium">{job.title}</TableCell>
            <TableCell align="center" numeric>
              {job.duration}
            </TableCell>
            <TableCell align="end" numeric>
              {job.credits.toLocaleString("fa-IR")}
            </TableCell>
            <TableCell align="end">
              <Badge variant={job.statusVariant} size="sm" dot>
                {job.status}
              </Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export const SortableAndSelectable: Story = {
  name: "مرتب‌سازی و انتخاب سطر (Sortable & Selectable)",
  render: () => <SortableSelectableDemo />,
};

export const StripedStickyAndDensities: Story = {
  name: "چسبان و راهراه (Sticky Header & Compact)",
  render: () => (
    <Table
      striped
      stickyHeader
      density="compact"
      containerClassName="max-h-56 overflow-y-auto"
    >
      <TableHeader>
        <TableRow>
          <TableHead>شناسه</TableHead>
          <TableHead>نام فایل</TableHead>
          <TableHead align="end">اعتبار</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {[...SAMPLE_JOBS, ...SAMPLE_JOBS].map((job, index) => (
          <TableRow key={`${job.id}-${index}`}>
            <TableCell numeric className="text-muted-foreground">
              {job.id}
            </TableCell>
            <TableCell>{job.title}</TableCell>
            <TableCell align="end" numeric>
              {job.credits.toLocaleString("fa-IR")}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
};

export const GlassSurfaceTable: Story = {
  name: "حالت شیشه‌ای (Glass Variant)",
  render: () => (
    <Table variant="glass" density="comfortable">
      <TableHeader>
        <TableRow>
          <TableHead>بسته</TableHead>
          <TableHead align="center">اعتبار</TableHead>
          <TableHead align="end">وضعیت</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell className="font-medium">حرفه‌ای ماهانه</TableCell>
          <TableCell align="center" numeric>
            {(2500).toLocaleString("fa-IR")}
          </TableCell>
          <TableCell align="end">
            <Badge variant="success" size="sm" dot>
              فعال
            </Badge>
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell className="font-medium">استودیو تیمی</TableCell>
          <TableCell align="center" numeric>
            {(10000).toLocaleString("fa-IR")}
          </TableCell>
          <TableCell align="end">
            <Badge variant="subtle" size="sm">
              قابل ارتقا
            </Badge>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  ),
};

function ToolbarPaginationDemo() {
  const [selectedIds, setSelectedIds] = useState<string[]>(["PRX-1042"]);
  const [page, setPage] = useState(1);

  const allSelected = selectedIds.length === SAMPLE_JOBS.length;
  const someSelected = selectedIds.length > 0 && !allSelected;

  const toggleAll = () => {
    setSelectedIds(allSelected ? [] : SAMPLE_JOBS.map((j) => j.id));
  };

  const toggleRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <div className="overflow-hidden rounded-card bg-card shadow-raised">
      <TableToolbar
        className="rounded-none bg-transparent shadow-none"
        start={
          <div className="flex h-8 items-center gap-2 whitespace-nowrap">
            <span className="text-footnote font-medium text-foreground">
              فهرست پردازش‌ها
            </span>
            {selectedIds.length > 0 ? (
              <Badge variant="tinted" size="sm">
                {selectedIds.length.toLocaleString("fa-IR")} انتخاب‌شده
              </Badge>
            ) : null}
          </div>
        }
        end={
          selectedIds.length > 0 ? (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setSelectedIds([])}
            >
              لغو انتخاب
            </Button>
          ) : (
            <Button size="sm" variant="tinted">
              پروژه جدید
            </Button>
          )
        }
      />
      <Table variant="plain">
        <TableHeader>
          <TableRow>
            <TableHead className="w-12" align="center">
              <Checkbox
                checked={allSelected}
                indeterminate={someSelected}
                onCheckedChange={toggleAll}
                aria-label="انتخاب همه"
              />
            </TableHead>
            <TableHead>عنوان پروژه</TableHead>
            <TableHead align="center">مدت</TableHead>
            <TableHead align="end">اعتبار</TableHead>
            <TableHead align="end">وضعیت</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {SAMPLE_JOBS.map((job) => {
            const checked = selectedIds.includes(job.id);
            return (
              <TableRow key={job.id} selected={checked}>
                <TableCell align="center">
                  <Checkbox
                    checked={checked}
                    onCheckedChange={() => toggleRow(job.id)}
                    aria-label={`انتخاب ${job.title}`}
                  />
                </TableCell>
                <TableCell className="font-medium">
                  {job.title}
                </TableCell>
                <TableCell align="center" numeric>
                  {job.duration}
                </TableCell>
                <TableCell align="end" numeric>
                  {job.credits.toLocaleString("fa-IR")}
                </TableCell>
                <TableCell align="end">
                  <Badge variant={job.statusVariant} size="sm" dot>
                    {job.status}
                  </Badge>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      <TablePagination
        className="bg-muted/20 px-4 py-3"
        page={page}
        totalPages={5}
        summary="نمایش ۱ تا ۴ از ۲۰ مورد"
        onPageChange={setPage}
      />
    </div>
  );
}

export const ToolbarAndPagination: Story = {
  name: "نوار ابزار، انتخاب گروهی و صفحه‌بندی (Toolbar & Pagination)",
  render: () => <ToolbarPaginationDemo />,
};

export const LoadingAndEmptyStates: Story = {
  name: "حالت بارگذاری و خالی (Loading & Empty)",
  render: () => (
    <div className="space-y-4">
      <Table loading>
        <TableHeader>
          <TableRow>
            <TableHead>شناسه</TableHead>
            <TableHead>عنوان</TableHead>
            <TableHead align="end">وضعیت</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableLoading columns={3} rows={3} />
        </TableBody>
      </Table>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>شناسه</TableHead>
            <TableHead>عنوان</TableHead>
            <TableHead align="end">وضعیت</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableEmpty
            colSpan={3}
            icon={<TrayIcon className="size-5" />}
            title="هنوز پروژه‌ای ثبت نشده است"
            description="اولین ویدیوی خود را بارگذاری کنید تا فهرست پردازش‌ها اینجا نمایش داده شود."
            action={
              <Button size="sm" variant="tinted">
                ساخت پروژه جدید
              </Button>
            }
          />
        </TableBody>
      </Table>
    </div>
  ),
};

export const DisabledWrapAndHorizontalScroll: Story = {
  name: "سطر غیرفعال، متن چندخطی و اسکرول افقی (States & Scroll)",
  render: () => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>شناسه</TableHead>
          <TableHead>توضیحات پردازش</TableHead>
          <TableHead align="center">مدت</TableHead>
          <TableHead align="end">اعتبار</TableHead>
          <TableHead align="end">وضعیت</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow interactive>
          <TableCell numeric className="text-muted-foreground">
            PRX-1042
          </TableCell>
          <TableCell wrap className="min-w-64">
            ترجمه و همگام‌سازی خودکار زیرنویس فارسی و انگلیسی با فونت وزیرمتن
          </TableCell>
          <TableCell align="center" numeric>
            ۰۰:۴۸
          </TableCell>
          <TableCell align="end" numeric>
            {(120).toLocaleString("fa-IR")}
          </TableCell>
          <TableCell align="end">
            <Badge variant="success" size="sm" dot>
              تکمیل‌شده
            </Badge>
          </TableCell>
        </TableRow>
        <TableRow interactive disabled>
          <TableCell numeric className="text-muted-foreground">
            PRX-1046
          </TableCell>
          <TableCell wrap className="min-w-64">
            این پردازش به دلیل اتمام اعتبار آرشیو و غیرفعال شده است
          </TableCell>
          <TableCell align="center" numeric>
            ۰۲:۱۰
          </TableCell>
          <TableCell align="end" numeric>
            {(0).toLocaleString("fa-IR")}
          </TableCell>
          <TableCell align="end">
            <Badge variant="outline" size="sm">
              آرشیوشده
            </Badge>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  ),
};

type ProjectRow = {
  id: string;
  owner: string;
  title: string;
  model: string;
  progress: number;
  credits: number;
  status: string;
  statusVariant: "success" | "tinted" | "destructive";
};

const DATA_TABLE_ROWS: ProjectRow[] = [
  {
    id: "PRX-201",
    owner: "سارا رضایی",
    title: "دوبله و زیرنویس معرفی محصول",
    model: "PerPix v2 Pro",
    progress: 100,
    credits: 180,
    status: "تکمیل‌شده",
    statusVariant: "success",
  },
  {
    id: "PRX-202",
    owner: "علی محمدی",
    title: "پادکست طراحی رابط کاربری",
    model: "Whisper Fast",
    progress: 65,
    credits: 320,
    status: "در حال پردازش",
    statusVariant: "tinted",
  },
  {
    id: "PRX-203",
    owner: "مهسا کریمی",
    title: "تیزر کمپین پاییز",
    model: "PerPix v2 Pro",
    progress: 20,
    credits: 95,
    status: "ناموفق",
    statusVariant: "destructive",
  },
];

function DataTableCustomCellsDemo() {
  const [selectedKeys, setSelectedKeys] = useState<string[]>(["PRX-201"]);
  const [page, setPage] = useState(1);

  const columns: TableColumn<ProjectRow>[] = [
    {
      id: "project",
      header: "پروژه و سازنده",
      sortable: true,
      sortValue: (row) => row.title,
      cell: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.owner} size="sm" />
          <div className="min-w-0">
            <p className="truncate font-medium text-foreground">{row.title}</p>
            <p className="text-caption text-muted-foreground">
              {row.owner} · {row.model}
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "progress",
      header: "پیشرفت",
      sortable: true,
      sortValue: (row) => row.progress,
      cell: (row) => (
        <div className="flex w-32 items-center gap-2">
          <Progress
            value={row.progress}
            size="sm"
            variant={
              row.statusVariant === "destructive"
                ? "destructive"
                : row.statusVariant === "success"
                  ? "success"
                  : "tinted"
            }
          />
          <span className="text-caption tabular-nums text-muted-foreground">
            {row.progress.toLocaleString("fa-IR")}٪
          </span>
        </div>
      ),
    },
    {
      id: "credits",
      header: "اعتبار",
      align: "end",
      numeric: true,
      sortable: true,
      accessorKey: "credits",
      cell: (row) => `${row.credits.toLocaleString("fa-IR")} اعتبار`,
    },
    {
      id: "status",
      header: "وضعیت",
      align: "end",
      cell: (row) => (
        <Badge variant={row.statusVariant} size="sm" dot>
          {row.status}
        </Badge>
      ),
    },
  ];

  return (
    <DataTable
      data={DATA_TABLE_ROWS}
      columns={columns}
      getRowKey={(row) => row.id}
      selectable
      selectedKeys={selectedKeys}
      onSelectionChange={setSelectedKeys}
      selectRowLabel={(row) => `انتخاب ${row.title}`}
      defaultSort={{ columnId: "credits", direction: "desc" }}
      toolbar={
        <TableToolbar
          className="rounded-none bg-transparent shadow-none"
          start={
            <div className="flex h-8 items-center gap-2 whitespace-nowrap">
              <span className="text-footnote font-medium text-foreground">
                جدول داده‌محور (Custom Cell Render)
              </span>
              {selectedKeys.length > 0 ? (
                <Badge variant="tinted" size="sm">
                  {selectedKeys.length.toLocaleString("fa-IR")} انتخاب‌شده
                </Badge>
              ) : null}
            </div>
          }
          end={
            selectedKeys.length > 0 ? (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setSelectedKeys([])}
              >
                لغو انتخاب
              </Button>
            ) : (
              <Button size="sm" variant="tinted">
                افزودن
              </Button>
            )
          }
        />
      }
      pagination={{
        page,
        totalPages: 4,
        summary: "نمایش ۱ تا ۳ از ۱۲ پروژه",
        onPageChange: setPage,
      }}
    />
  );
}

export const DataTableWithCustomCells: Story = {
  name: "جدول داده‌محور و رندر سفارشی سلول (DataTable & Custom Cells)",
  render: () => <DataTableCustomCellsDemo />,
};
