import { useState, useMemo } from 'react';
import { useDashboardData } from '@/hooks/useDashboardData';
import type { HalloWelt } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';
import { AI_PHOTO_SCAN, AI_PHOTO_LOCATION } from '@/config/ai-features';
import { HalloWeltDialog } from '@/components/dialogs/HalloWeltDialog';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { StatCard } from '@/components/StatCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  IconAlertCircle, IconPlus, IconPencil, IconTrash,
  IconUsers, IconMessage, IconSearch, IconMoodSmile,
} from '@tabler/icons-react';

export default function DashboardOverview() {
  const { halloWelt, loading, error, fetchAll } = useDashboardData();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<HalloWelt | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<HalloWelt | null>(null);
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return halloWelt;
    return halloWelt.filter(r =>
      (r.fields.vorname ?? '').toLowerCase().includes(q) ||
      (r.fields.nachname ?? '').toLowerCase().includes(q) ||
      (r.fields.nachricht ?? '').toLowerCase().includes(q)
    );
  }, [halloWelt, search]);

  const totalMessages = halloWelt.length;
  const withMessage = halloWelt.filter(r => r.fields.nachricht && r.fields.nachricht.trim() !== '').length;

  if (loading) return <DashboardSkeleton />;
  if (error) return <DashboardError error={error} onRetry={fetchAll} />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Gästebuch</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Alle Grüße und Nachrichten</p>
        </div>
        <Button onClick={() => { setEditRecord(null); setDialogOpen(true); }} className="shrink-0 gap-2">
          <IconPlus size={16} className="shrink-0" />
          <span>Neuer Eintrag</span>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <StatCard
          title="Einträge"
          value={String(totalMessages)}
          description="Gesamt"
          icon={<IconUsers size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Nachrichten"
          value={String(withMessage)}
          description="Mit Text"
          icon={<IconMessage size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Grüße"
          value={String(totalMessages - withMessage)}
          description="Nur Namen"
          icon={<IconMoodSmile size={18} className="text-muted-foreground" />}
        />
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <IconSearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground shrink-0" />
        <Input
          placeholder="Suchen..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Message Wall */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4 rounded-[27px] bg-card border border-border">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
            <IconMessage size={28} className="text-primary" stroke={1.5} />
          </div>
          <div className="text-center">
            <h3 className="font-semibold text-foreground mb-1">
              {search ? 'Keine Ergebnisse' : 'Noch keine Einträge'}
            </h3>
            <p className="text-sm text-muted-foreground">
              {search ? 'Versuche einen anderen Suchbegriff.' : 'Füge den ersten Eintrag hinzu!'}
            </p>
          </div>
          {!search && (
            <Button onClick={() => { setEditRecord(null); setDialogOpen(true); }} className="gap-2">
              <IconPlus size={16} />
              Ersten Eintrag hinzufügen
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(record => (
            <MessageCard
              key={record.record_id}
              record={record}
              onEdit={() => { setEditRecord(record); setDialogOpen(true); }}
              onDelete={() => setDeleteTarget(record)}
            />
          ))}
        </div>
      )}

      {/* Dialogs */}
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

      <ConfirmDialog
        open={!!deleteTarget}
        title="Eintrag löschen"
        description={`Soll der Eintrag von ${deleteTarget?.fields.vorname ?? ''} ${deleteTarget?.fields.nachname ?? ''} wirklich gelöscht werden?`}
        onConfirm={async () => {
          if (!deleteTarget) return;
          await LivingAppsService.deleteHalloWeltEntry(deleteTarget.record_id);
          setDeleteTarget(null);
          fetchAll();
        }}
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
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { vorname, nachname, nachricht } = record.fields;
  const initials = [vorname?.[0], nachname?.[0]].filter(Boolean).join('').toUpperCase() || '?';
  const fullName = [vorname, nachname].filter(Boolean).join(' ') || 'Unbekannt';

  return (
    <div className="bg-card rounded-[20px] shadow-sm border border-border overflow-hidden flex flex-col">
      {/* Card header */}
      <div className="flex items-center gap-3 px-5 pt-5 pb-4">
        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
          <span className="text-sm font-bold text-primary">{initials}</span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-foreground truncate">{fullName}</p>
        </div>
        <div className="flex gap-1 shrink-0">
          <button
            onClick={onEdit}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            title="Bearbeiten"
          >
            <IconPencil size={15} />
          </button>
          <button
            onClick={onDelete}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
            title="Löschen"
          >
            <IconTrash size={15} />
          </button>
        </div>
      </div>

      {/* Message body */}
      {nachricht ? (
        <div className="px-5 pb-5 flex-1">
          <p className="text-sm text-muted-foreground leading-relaxed line-clamp-4">{nachricht}</p>
        </div>
      ) : (
        <div className="px-5 pb-5 flex-1">
          <p className="text-sm text-muted-foreground/50 italic">Keine Nachricht</p>
        </div>
      )}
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
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
      </div>
      <Skeleton className="h-9 w-64" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-40 rounded-[20px]" />)}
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
