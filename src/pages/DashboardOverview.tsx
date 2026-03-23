import { useState, useMemo } from 'react';
import { useDashboardData } from '@/hooks/useDashboardData';
import type { HalloWelt } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';
import { AI_PHOTO_SCAN, AI_PHOTO_LOCATION } from '@/config/ai-features';
import { HalloWeltDialog } from '@/components/dialogs/HalloWeltDialog';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  IconAlertCircle, IconPlus, IconPencil, IconTrash,
  IconSearch, IconMessage, IconUser, IconX,
} from '@tabler/icons-react';

export default function DashboardOverview() {
  const { halloWelt, loading, error, fetchAll } = useDashboardData();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<HalloWelt | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<HalloWelt | null>(null);
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const s = search.toLowerCase().trim();
    if (!s) return halloWelt;
    return halloWelt.filter(r =>
      [r.fields.vorname, r.fields.nachname, r.fields.nachricht]
        .some(v => v?.toLowerCase().includes(s))
    );
  }, [halloWelt, search]);

  if (loading) return <DashboardSkeleton />;
  if (error) return <DashboardError error={error} onRetry={fetchAll} />;

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await LivingAppsService.deleteHalloWeltEntry(deleteTarget.record_id);
    setDeleteTarget(null);
    fetchAll();
  };

  const openCreate = () => {
    setEditRecord(null);
    setDialogOpen(true);
  };

  const openEdit = (record: HalloWelt) => {
    setEditRecord(record);
    setDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Nachrichten</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {halloWelt.length} {halloWelt.length === 1 ? 'Eintrag' : 'Einträge'}
          </p>
        </div>
        <Button onClick={openCreate} className="shrink-0 w-full sm:w-auto">
          <IconPlus size={16} className="mr-2 shrink-0" />
          Neue Nachricht
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <IconSearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Suchen..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="pl-9 pr-9"
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <IconX size={15} />
          </button>
        )}
      </div>

      {/* Message cards */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4 rounded-2xl border border-dashed border-border bg-muted/20">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
            <IconMessage size={28} stroke={1.5} className="text-primary" />
          </div>
          <div className="text-center">
            <p className="font-semibold text-foreground">
              {search ? 'Keine Treffer' : 'Noch keine Nachrichten'}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              {search
                ? 'Suche anpassen oder Filter löschen.'
                : 'Klicke auf "Neue Nachricht" um zu beginnen.'}
            </p>
          </div>
          {!search && (
            <Button onClick={openCreate} variant="outline" size="sm">
              <IconPlus size={14} className="mr-1.5" />
              Neue Nachricht
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(record => (
            <MessageCard
              key={record.record_id}
              record={record}
              onEdit={openEdit}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      {/* Dialog */}
      <HalloWeltDialog
        open={dialogOpen}
        onClose={() => { setDialogOpen(false); setEditRecord(null); }}
        onSubmit={async (fields) => {
          if (editRecord) {
            await LivingAppsService.updateHalloWeltEntry(editRecord.record_id, fields);
          } else {
            await LivingAppsService.createHalloWeltEntry(fields);
          }
          fetchAll();
        }}
        defaultValues={editRecord?.fields}
        enablePhotoScan={AI_PHOTO_SCAN['HalloWelt']}
        enablePhotoLocation={AI_PHOTO_LOCATION['HalloWelt']}
      />

      {/* Confirm delete */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="Nachricht löschen"
        description={`Soll die Nachricht von ${deleteTarget?.fields.vorname ?? ''} ${deleteTarget?.fields.nachname ?? ''} wirklich gelöscht werden?`}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}

function MessageCard({
  record,
  onEdit,
  onDelete,
}: {
  record: HalloWelt;
  onEdit: (r: HalloWelt) => void;
  onDelete: (r: HalloWelt) => void;
}) {
  const initials = [record.fields.vorname, record.fields.nachname]
    .map(s => s?.charAt(0)?.toUpperCase() ?? '')
    .join('');

  const fullName = [record.fields.vorname, record.fields.nachname].filter(Boolean).join(' ') || 'Unbekannt';

  return (
    <div className="group flex flex-col gap-3 rounded-2xl bg-card border border-border p-5 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      {/* Avatar + Name row */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-semibold shrink-0 select-none">
          {initials || <IconUser size={18} stroke={1.5} />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-foreground truncate">{fullName}</p>
          {record.fields.vorname && record.fields.nachname && (
            <p className="text-xs text-muted-foreground truncate">
              {record.fields.vorname} {record.fields.nachname}
            </p>
          )}
        </div>
      </div>

      {/* Message body */}
      {record.fields.nachricht ? (
        <p className="text-sm text-foreground/80 leading-relaxed line-clamp-4 flex-1">
          {record.fields.nachricht}
        </p>
      ) : (
        <p className="text-sm text-muted-foreground italic flex-1">Keine Nachricht</p>
      )}

      {/* Actions */}
      <div className="flex items-center justify-end gap-1 pt-1 border-t border-border/50">
        <button
          onClick={() => onEdit(record)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
        >
          <IconPencil size={13} className="shrink-0" />
          Bearbeiten
        </button>
        <button
          onClick={() => onDelete(record)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
        >
          <IconTrash size={13} className="shrink-0" />
          Löschen
        </button>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-9 w-36" />
      </div>
      <Skeleton className="h-10 w-72" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-44 rounded-2xl" />)}
      </div>
    </div>
  );
}

function DashboardError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center">
        <IconAlertCircle size={22} className="text-destructive" />
      </div>
      <div className="text-center">
        <h3 className="font-semibold text-foreground mb-1">Fehler beim Laden</h3>
        <p className="text-sm text-muted-foreground max-w-xs">{error.message}</p>
      </div>
      <Button variant="outline" size="sm" onClick={onRetry}>Erneut versuchen</Button>
    </div>
  );
}
