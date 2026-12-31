import { useMemo, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { InboxIcon } from "@animateicons/react/lucide";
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
import { m } from "../i18n";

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
    title: m["table.sampleReelTitle"](),
    duration: m["table.sampleDurationReel"](),
    credits: 120,
    status: m["table.completed"](),
    statusVariant: "success" as const,
  },
  {
    id: "PRX-1043",
    title: m["table.samplePodcastTitle"](),
    duration: m["table.sampleDurationPodcast"](),
    credits: 450,
    status: m["common.processing"](),
    statusVariant: "tinted" as const,
  },
  {
    id: "PRX-1044",
    title: m["table.sampleTutorialTitle"](),
    duration: m["table.sampleDurationTutorial"](),
    credits: 240,
    status: m["table.completed"](),
    statusVariant: "success" as const,
  },
  {
    id: "PRX-1045",
    title: m["table.sampleTeaserTitle"](),
    duration: m["table.sampleDurationTeaser"](),
    credits: 90,
    status: m["common.failed"](),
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
          <TableHead>{m["table.id"]()}</TableHead>
          <TableHead>{m["common.projectTitle"]()}</TableHead>
          <TableHead align="center">{m["table.duration"]()}</TableHead>
          <TableHead align="end">{m["table.credit"]()}</TableHead>
          <TableHead align="end">{m["common.status"]()}</TableHead>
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
          <TableCell colSpan={3}>{m["table.totalCreditsUsed"]()}</TableCell>
          <TableCell align="end" numeric>
            {(900).toLocaleString("fa-IR")}
          </TableCell>
          <TableCell />
        </TableRow>
      </TableFooter>
      <TableCaption>{m["table.recentJobsCaption"]()}</TableCaption>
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
          <TableHead>{m["table.project"]()}</TableHead>
          <TableHead align="center">{m["table.duration"]()}</TableHead>
          <TableHead
            align="end"
            sortable
            sortDirection={sortDir}
            onSort={toggleSort}
          >
            {m["table.creditsUsed"]()}
          </TableHead>
          <TableHead align="end">{m["common.status"]()}</TableHead>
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
  name: m["table.sortableSelectableStory"](),
  render: () => <SortableSelectableDemo />,
};

export const StripedStickyAndDensities: Story = {
  name: m["table.stickyCompactStory"](),
  render: () => (
    <Table
      striped
      stickyHeader
      density="compact"
      containerClassName="max-h-56 overflow-y-auto"
    >
      <TableHeader>
        <TableRow>
          <TableHead>{m["table.id"]()}</TableHead>
          <TableHead>{m["table.fileName"]()}</TableHead>
          <TableHead align="end">{m["table.credit"]()}</TableHead>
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
  name: m["table.glassVariantStory"](),
  render: () => (
    <Table variant="glass" density="comfortable">
      <TableHeader>
        <TableRow>
          <TableHead>{m["table.plan"]()}</TableHead>
          <TableHead align="center">{m["table.credit"]()}</TableHead>
          <TableHead align="end">{m["common.status"]()}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell className="font-medium">
            {m["table.proMonthly"]()}
          </TableCell>
          <TableCell align="center" numeric>
            {(2500).toLocaleString("fa-IR")}
          </TableCell>
          <TableCell align="end">
            <Badge variant="success" size="sm" dot>
              {m["common.glassMaterial"]()}
            </Badge>
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell className="font-medium">
            {m["table.teamStudio"]()}
          </TableCell>
          <TableCell align="center" numeric>
            {(10000).toLocaleString("fa-IR")}
          </TableCell>
          <TableCell align="end">
            <Badge variant="subtle" size="sm">
              {m["table.upgradable"]()}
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
              {m["table.jobsList"]()}
            </span>
            {selectedIds.length > 0 ? (
              <Badge variant="tinted" size="sm">
                {selectedIds.length.toLocaleString("fa-IR")}{" "}
                {m["common.selected"]()}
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
              {m["table.clearSelection"]()}
            </Button>
          ) : (
            <Button size="sm" variant="tinted">
              {m["common.newProject"]()}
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
                aria-label={m["table.selectAll"]()}
              />
            </TableHead>
            <TableHead>{m["common.projectTitle"]()}</TableHead>
            <TableHead align="center">{m["table.duration"]()}</TableHead>
            <TableHead align="end">{m["table.credit"]()}</TableHead>
            <TableHead align="end">{m["common.status"]()}</TableHead>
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
                    aria-label={m["table.selectRow"]({ p0: job.title })}
                  />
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
            );
          })}
        </TableBody>
      </Table>
      <TablePagination
        className="bg-muted/20 px-4 py-3"
        page={page}
        totalPages={5}
        summary={m["table.paginationSummary"]()}
        onPageChange={setPage}
      />
    </div>
  );
}

export const ToolbarAndPagination: Story = {
  name: m["table.toolbarPaginationStory"](),
  render: () => <ToolbarPaginationDemo />,
};

export const LoadingAndEmptyStates: Story = {
  name: m["table.loadingEmptyStory"](),
  render: () => (
    <div className="space-y-4">
      <Table loading>
        <TableHeader>
          <TableRow>
            <TableHead>{m["table.id"]()}</TableHead>
            <TableHead>{m["table.title"]()}</TableHead>
            <TableHead align="end">{m["common.status"]()}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableLoading columns={3} rows={3} />
        </TableBody>
      </Table>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{m["table.id"]()}</TableHead>
            <TableHead>{m["table.title"]()}</TableHead>
            <TableHead align="end">{m["common.status"]()}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableEmpty
            colSpan={3}
            icon={<InboxIcon className="size-5" />}
            title={m["table.emptyTitle"]()}
            description={m["table.emptyDescription"]()}
            action={
              <Button size="sm" variant="tinted">
                {m["table.createNewProject"]()}
              </Button>
            }
          />
        </TableBody>
      </Table>
    </div>
  ),
};

export const DisabledWrapAndHorizontalScroll: Story = {
  name: m["table.statesScrollStory"](),
  render: () => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{m["table.id"]()}</TableHead>
          <TableHead>{m["table.jobDescription"]()}</TableHead>
          <TableHead align="center">{m["table.duration"]()}</TableHead>
          <TableHead align="end">{m["table.credit"]()}</TableHead>
          <TableHead align="end">{m["common.status"]()}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow interactive>
          <TableCell numeric className="text-muted-foreground">
            PRX-1042
          </TableCell>
          <TableCell wrap className="min-w-64">
            {m["table.sampleLongDescription"]()}
          </TableCell>
          <TableCell align="center" numeric>
            {m["table.sampleDurationReel"]()}
          </TableCell>
          <TableCell align="end" numeric>
            {(120).toLocaleString("fa-IR")}
          </TableCell>
          <TableCell align="end">
            <Badge variant="success" size="sm" dot>
              {m["table.completed"]()}
            </Badge>
          </TableCell>
        </TableRow>
        <TableRow interactive disabled>
          <TableCell numeric className="text-muted-foreground">
            PRX-1046
          </TableCell>
          <TableCell wrap className="min-w-64">
            {m["table.disabledRowReason"]()}
          </TableCell>
          <TableCell align="center" numeric>
            {m["table.sampleDurationArchived"]()}
          </TableCell>
          <TableCell align="end" numeric>
            {(0).toLocaleString("fa-IR")}
          </TableCell>
          <TableCell align="end">
            <Badge variant="outline" size="sm">
              {m["table.archived"]()}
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
    owner: m["table.sampleOwnerSara"](),
    title: m["table.sampleDubbingTitle"](),
    model: "PerPix v2 Pro",
    progress: 100,
    credits: 180,
    status: m["table.completed"](),
    statusVariant: "success",
  },
  {
    id: "PRX-202",
    owner: m["table.sampleOwnerAli"](),
    title: m["table.sampleUiPodcastTitle"](),
    model: "Whisper Fast",
    progress: 65,
    credits: 320,
    status: m["common.processing"](),
    statusVariant: "tinted",
  },
  {
    id: "PRX-203",
    owner: m["table.sampleOwnerMahsa"](),
    title: m["table.sampleAutumnTeaserTitle"](),
    model: "PerPix v2 Pro",
    progress: 20,
    credits: 95,
    status: m["common.failed"](),
    statusVariant: "destructive",
  },
];

function DataTableCustomCellsDemo() {
  const [selectedKeys, setSelectedKeys] = useState<string[]>(["PRX-201"]);
  const [page, setPage] = useState(1);

  const columns: TableColumn<ProjectRow>[] = [
    {
      id: "project",
      header: m["table.projectAndOwner"](),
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
      header: m["table.progress"](),
      sortable: true,
      sortValue: (row) => row.progress,
      cell: (row) => (
        <div className="flex w-32 items-center gap-2">
          <Progress
            value={row.progress}
            size="sm"
            aria-label={row.title}
            variant={
              row.statusVariant === "destructive"
                ? "destructive"
                : row.statusVariant === "success"
                  ? "success"
                  : "tinted"
            }
          />
          <span className="text-caption text-muted-foreground tabular-nums">
            {row.progress.toLocaleString("fa-IR")}
            {m["common.active"]()}
          </span>
        </div>
      ),
    },
    {
      id: "credits",
      header: m["table.credit"](),
      align: "end",
      numeric: true,
      sortable: true,
      accessorKey: "credits",
      cell: (row) =>
        m["table.creditsCount"]({ p0: row.credits.toLocaleString("fa-IR") }),
    },
    {
      id: "status",
      header: m["common.status"](),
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
      selectRowLabel={(row) => m["table.selectRow"]({ p0: row.title })}
      defaultSort={{ columnId: "credits", direction: "desc" }}
      toolbar={
        <TableToolbar
          className="rounded-none bg-transparent shadow-none"
          start={
            <div className="flex h-8 items-center gap-2 whitespace-nowrap">
              <span className="text-footnote font-medium text-foreground">
                {m["table.dataTableTitle"]()}
              </span>
              {selectedKeys.length > 0 ? (
                <Badge variant="tinted" size="sm">
                  {selectedKeys.length.toLocaleString("fa-IR")}{" "}
                  {m["common.selected"]()}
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
                {m["table.clearSelection"]()}
              </Button>
            ) : (
              <Button size="sm" variant="tinted">
                {m["common.add"]()}
              </Button>
            )
          }
        />
      }
      pagination={{
        page,
        totalPages: 4,
        summary: m["table.dataTableSummary"](),
        onPageChange: setPage,
      }}
    />
  );
}

export const DataTableWithCustomCells: Story = {
  name: m["table.dataTableStory"](),
  render: () => <DataTableCustomCellsDemo />,
};
