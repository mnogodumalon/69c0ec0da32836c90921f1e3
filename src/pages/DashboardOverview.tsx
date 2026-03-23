import { useState, useMemo } from 'react';
import { useDashboardData } from '@/hooks/useDashboardData';
import type { HalloWelt, Adressdaten } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';
import { AI_PHOTO_SCAN, AI_PHOTO_LOCATION } from '@/config/ai-features';
import { HalloWeltDialog } from '@/components/dialogs/HalloWeltDialog';
import { AdressdatenDialog } from '@/components/dialogs/AdressdatenDialog';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { StatCard } from '@/components/StatCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  IconAlertCircle, IconPlus, IconPencil, IconTrash, IconSearch,
  IconUser, IconBuilding, IconMail, IconPhone, IconMapPin,
  IconMessageCircle, IconAddressBook, IconX,
} from '@tabler/icons-react';

export default function DashboardOverview() {
  const {
    halloWelt, adressdaten,
    loading, error, fetchAll,
  } = useDashboardData();

  // Hallo Welt state
  const [hwDialogOpen, setHwDialogOpen] = useState(false);
  const [hwEdit, setHwEdit] = useState<HalloWelt | null>(null);
  const [hwDelete, setHwDelete] = useState<HalloWelt | null>(null);

  // Adressdaten state
  const [adDialogOpen, setAdDialogOpen] = useState(false);
  const [adEdit, setAdEdit] = useState<Adressdaten | null>(null);
  const [adDelete, setAdDelete] = useState<Adressdaten | null>(null);

  // Search & view state
  const [adSearch, setAdSearch] = useState('');
  const [hwSearch, setHwSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'addresses' | 'messages'>('addresses');
  const [expandedMsg, setExpandedMsg] = useState<string | null>(null);

  const filteredAddresses = useMemo(() => {
    if (!adSearch.trim()) return adressdaten;
    const q = adSearch.toLowerCase();
    return adressdaten.filter(r => {
      const f = r.fields;
      return [
        f.adressbezeichnung, f.adresse_vorname, f.adresse_nachname,
        f.adresse_firma, f.adresse_ort, f.adresse_email, f.adresse_telefon,
      ].some(v => v?.toLowerCase().includes(q));
    });
  }, [adressdaten, adSearch]);

  const filteredMessages = useMemo(() => {
    if (!hwSearch.trim()) return halloWelt;
    const q = hwSearch.toLowerCase();
    return halloWelt.filter(r => {
      const f = r.fields;
      return [f.vorname, f.nachname, f.nachricht].some(v => v?.toLowerCase().includes(q));
    });
  }, [halloWelt, hwSearch]);

  if (loading) return <DashboardSkeleton />;
  if (error) return <DashboardError error={error} onRetry={fetchAll} />;

  const handleHwCreate = async (fields: HalloWelt['fields']) => {
    await LivingAppsService.createHalloWeltEntry(fields);
    fetchAll();
  };

  const handleHwUpdate = async (fields: HalloWelt['fields']) => {
    if (!hwEdit) return;
    await LivingAppsService.updateHalloWeltEntry(hwEdit.record_id, fields);
    setHwEdit(null);
    fetchAll();
  };

  const handleHwDelete = async () => {
    if (!hwDelete) return;
    await LivingAppsService.deleteHalloWeltEntry(hwDelete.record_id);
    setHwDelete(null);
    fetchAll();
  };

  const handleAdCreate = async (fields: Adressdaten['fields']) => {
    await LivingAppsService.createAdressdatenEntry(fields);
    fetchAll();
  };

  const handleAdUpdate = async (fields: Adressdaten['fields']) => {
    if (!adEdit) return;
    await LivingAppsService.updateAdressdatenEntry(adEdit.record_id, fields);
    setAdEdit(null);
    fetchAll();
  };

  const handleAdDelete = async () => {
    if (!adDelete) return;
    await LivingAppsService.deleteAdressdatenEntry(adDelete.record_id);
    setAdDelete(null);
    fetchAll();
  };

  return (
    <div className="space-y-6">
      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="Adressen"
          value={String(adressdaten.length)}
          description="Gesamt"
          icon={<IconAddressBook size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Nachrichten"
          value={String(halloWelt.length)}
          description="Gesamt"
          icon={<IconMessageCircle size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Firmen"
          value={String(adressdaten.filter(r => !!r.fields.adresse_firma).length)}
          description="Mit Firmeneintrag"
          icon={<IconBuilding size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Mit E-Mail"
          value={String(adressdaten.filter(r => !!r.fields.adresse_email).length)}
          description="Kontaktierbar"
          icon={<IconMail size={18} className="text-muted-foreground" />}
        />
      </div>

      {/* Tab navigation */}
      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={() => setActiveTab('addresses')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
            activeTab === 'addresses'
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground hover:bg-muted/80'
          }`}
        >
          <IconAddressBook size={16} className="shrink-0" />
          Adressbuch
          <Badge variant="secondary" className="ml-1">{adressdaten.length}</Badge>
        </button>
        <button
          onClick={() => setActiveTab('messages')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
            activeTab === 'messages'
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground hover:bg-muted/80'
          }`}
        >
          <IconMessageCircle size={16} className="shrink-0" />
          Nachrichten
          <Badge variant="secondary" className="ml-1">{halloWelt.length}</Badge>
        </button>
      </div>

      {/* Address Book View */}
      {activeTab === 'addresses' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 min-w-0 max-w-sm">
              <IconSearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Adresse suchen..."
                value={adSearch}
                onChange={e => setAdSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            {adSearch && (
              <button
                onClick={() => setAdSearch('')}
                className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors"
              >
                <IconX size={16} />
              </button>
            )}
            <Button
              onClick={() => setAdDialogOpen(true)}
              className="shrink-0 ml-auto"
            >
              <IconPlus size={16} className="mr-2 shrink-0" />
              <span className="hidden sm:inline">Adresse hinzufügen</span>
              <span className="sm:hidden">Neu</span>
            </Button>
          </div>

          {filteredAddresses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4 rounded-2xl border border-dashed border-border">
              <IconAddressBook size={48} className="text-muted-foreground" stroke={1.5} />
              <div className="text-center">
                <p className="font-medium text-foreground">Keine Adressen gefunden</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {adSearch ? 'Suchbegriff ändern oder' : ''} Neue Adresse hinzufügen
                </p>
              </div>
              {!adSearch && (
                <Button onClick={() => setAdDialogOpen(true)}>
                  <IconPlus size={16} className="mr-2" />
                  Erste Adresse anlegen
                </Button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredAddresses.map(record => {
                const f = record.fields;
                const fullName = [f.adresse_vorname, f.adresse_nachname].filter(Boolean).join(' ');
                const label = f.adressbezeichnung || fullName || f.adresse_firma || 'Unbenannt';
                const initials = (f.adresse_vorname?.[0] ?? '') + (f.adresse_nachname?.[0] ?? '');
                const hasContact = f.adresse_email || f.adresse_telefon;
                const hasAddress = f.adresse_strasse;

                return (
                  <div
                    key={record.record_id}
                    className="bg-card rounded-2xl shadow-sm border border-border overflow-hidden hover:shadow-md transition-shadow"
                  >
                    <div className="p-4">
                      <div className="flex items-start gap-3">
                        {/* Avatar */}
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm shrink-0">
                          {initials || <IconUser size={18} />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-foreground truncate">{label}</p>
                          {f.adressbezeichnung && fullName && (
                            <p className="text-sm text-muted-foreground truncate">{fullName}</p>
                          )}
                          {f.adresse_firma && (
                            <div className="flex items-center gap-1 mt-0.5">
                              <IconBuilding size={12} className="shrink-0 text-muted-foreground" />
                              <p className="text-xs text-muted-foreground truncate">{f.adresse_firma}</p>
                            </div>
                          )}
                        </div>
                        <div className="flex gap-1 shrink-0">
                          <button
                            onClick={() => { setAdEdit(record); setAdDialogOpen(true); }}
                            className="w-7 h-7 rounded-lg hover:bg-muted flex items-center justify-center text-muted-foreground transition-colors"
                            title="Bearbeiten"
                          >
                            <IconPencil size={14} />
                          </button>
                          <button
                            onClick={() => setAdDelete(record)}
                            className="w-7 h-7 rounded-lg hover:bg-destructive/10 flex items-center justify-center text-muted-foreground hover:text-destructive transition-colors"
                            title="Löschen"
                          >
                            <IconTrash size={14} />
                          </button>
                        </div>
                      </div>

                      {(hasContact || hasAddress) && (
                        <div className="mt-3 space-y-1.5 border-t border-border pt-3">
                          {f.adresse_email && (
                            <a
                              href={`mailto:${f.adresse_email}`}
                              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors group"
                            >
                              <IconMail size={13} className="shrink-0 group-hover:text-primary" />
                              <span className="truncate">{f.adresse_email}</span>
                            </a>
                          )}
                          {f.adresse_telefon && (
                            <a
                              href={`tel:${f.adresse_telefon}`}
                              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors group"
                            >
                              <IconPhone size={13} className="shrink-0 group-hover:text-primary" />
                              <span className="truncate">{f.adresse_telefon}</span>
                            </a>
                          )}
                          {hasAddress && (
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <IconMapPin size={13} className="shrink-0" />
                              <span className="truncate">
                                {[
                                  [f.adresse_strasse, f.adresse_hausnummer].filter(Boolean).join(' '),
                                  [f.adresse_plz, f.adresse_ort].filter(Boolean).join(' '),
                                  f.adresse_land,
                                ].filter(Boolean).join(', ')}
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Messages View */}
      {activeTab === 'messages' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 min-w-0 max-w-sm">
              <IconSearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Nachrichten suchen..."
                value={hwSearch}
                onChange={e => setHwSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            {hwSearch && (
              <button
                onClick={() => setHwSearch('')}
                className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors"
              >
                <IconX size={16} />
              </button>
            )}
            <Button
              onClick={() => setHwDialogOpen(true)}
              className="shrink-0 ml-auto"
            >
              <IconPlus size={16} className="mr-2 shrink-0" />
              <span className="hidden sm:inline">Nachricht hinzufügen</span>
              <span className="sm:hidden">Neu</span>
            </Button>
          </div>

          {filteredMessages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4 rounded-2xl border border-dashed border-border">
              <IconMessageCircle size={48} className="text-muted-foreground" stroke={1.5} />
              <div className="text-center">
                <p className="font-medium text-foreground">Keine Nachrichten gefunden</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {hwSearch ? 'Suchbegriff ändern oder' : ''} Neue Nachricht hinzufügen
                </p>
              </div>
              {!hwSearch && (
                <Button onClick={() => setHwDialogOpen(true)}>
                  <IconPlus size={16} className="mr-2" />
                  Erste Nachricht anlegen
                </Button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredMessages.map(record => {
                const f = record.fields;
                const fullName = [f.vorname, f.nachname].filter(Boolean).join(' ') || 'Unbekannt';
                const initials = (f.vorname?.[0] ?? '') + (f.nachname?.[0] ?? '');
                const isExpanded = expandedMsg === record.record_id;
                const msgPreview = f.nachricht && f.nachricht.length > 120
                  ? f.nachricht.slice(0, 120) + '…'
                  : f.nachricht;

                return (
                  <div
                    key={record.record_id}
                    className="bg-card rounded-2xl shadow-sm border border-border overflow-hidden hover:shadow-md transition-shadow"
                  >
                    <div className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm shrink-0">
                          {initials || <IconUser size={18} />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-foreground truncate">{fullName}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">Hallo Welt</p>
                        </div>
                        <div className="flex gap-1 shrink-0">
                          <button
                            onClick={() => { setHwEdit(record); setHwDialogOpen(true); }}
                            className="w-7 h-7 rounded-lg hover:bg-muted flex items-center justify-center text-muted-foreground transition-colors"
                            title="Bearbeiten"
                          >
                            <IconPencil size={14} />
                          </button>
                          <button
                            onClick={() => setHwDelete(record)}
                            className="w-7 h-7 rounded-lg hover:bg-destructive/10 flex items-center justify-center text-muted-foreground hover:text-destructive transition-colors"
                            title="Löschen"
                          >
                            <IconTrash size={14} />
                          </button>
                        </div>
                      </div>

                      {f.nachricht && (
                        <div className="mt-3 border-t border-border pt-3">
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            {isExpanded ? f.nachricht : msgPreview}
                          </p>
                          {f.nachricht && f.nachricht.length > 120 && (
                            <button
                              onClick={() => setExpandedMsg(isExpanded ? null : record.record_id)}
                              className="text-xs text-primary mt-1.5 hover:underline"
                            >
                              {isExpanded ? 'Weniger anzeigen' : 'Mehr anzeigen'}
                            </button>
                          )}
                        </div>
                      )}

                      {!f.nachricht && (
                        <div className="mt-3 border-t border-border pt-3">
                          <p className="text-sm text-muted-foreground italic">Keine Nachricht</p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Hallo Welt Dialog */}
      <HalloWeltDialog
        open={hwDialogOpen}
        onClose={() => { setHwDialogOpen(false); setHwEdit(null); }}
        onSubmit={hwEdit ? handleHwUpdate : handleHwCreate}
        defaultValues={hwEdit?.fields}
        enablePhotoScan={AI_PHOTO_SCAN['HalloWelt']}
        enablePhotoLocation={AI_PHOTO_LOCATION['HalloWelt']}
      />

      {/* Adressdaten Dialog */}
      <AdressdatenDialog
        open={adDialogOpen}
        onClose={() => { setAdDialogOpen(false); setAdEdit(null); }}
        onSubmit={adEdit ? handleAdUpdate : handleAdCreate}
        defaultValues={adEdit?.fields}
        enablePhotoScan={AI_PHOTO_SCAN['Adressdaten']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Adressdaten']}
      />

      {/* Delete confirmations */}
      <ConfirmDialog
        open={!!hwDelete}
        title="Nachricht löschen"
        description={`Soll die Nachricht von "${[hwDelete?.fields.vorname, hwDelete?.fields.nachname].filter(Boolean).join(' ') || 'Unbekannt'}" wirklich gelöscht werden?`}
        onConfirm={handleHwDelete}
        onClose={() => setHwDelete(null)}
      />
      <ConfirmDialog
        open={!!adDelete}
        title="Adresse löschen"
        description={`Soll der Eintrag "${adDelete?.fields.adressbezeichnung || [adDelete?.fields.adresse_vorname, adDelete?.fields.adresse_nachname].filter(Boolean).join(' ') || 'Unbekannt'}" wirklich gelöscht werden?`}
        onConfirm={handleAdDelete}
        onClose={() => setAdDelete(null)}
      />
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
      </div>
      <div className="flex gap-2">
        <Skeleton className="h-10 w-36 rounded-xl" />
        <Skeleton className="h-10 w-36 rounded-xl" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-40 rounded-2xl" />)}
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
