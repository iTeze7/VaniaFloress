import { useEffect, useMemo, useState } from 'react';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { ptBR } from 'date-fns/locale';
import { format } from 'date-fns';
import { CalendarDays, Clock, Loader2, RotateCcw, Save, Trash2 } from 'lucide-react';
import { BRAZILIAN_HOLIDAYS, formatDateKey, getHolidayName } from '@/utils/brazilianHolidays';
import { cn } from '@/lib/utils';

interface Override {
  id: string;
  date: string; // YYYY-MM-DD
  morning_enabled: boolean;
  afternoon_enabled: boolean;
  special_enabled: boolean;
  note: string | null;
}

const AdminSchedule = () => {
  const [overrides, setOverrides] = useState<Override[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Form state for selected date
  const [morning, setMorning] = useState(true);
  const [afternoon, setAfternoon] = useState(true);
  const [special, setSpecial] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    fetchOverrides();
  }, []);

  const fetchOverrides = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('delivery_schedule_overrides')
      .select('*')
      .order('date', { ascending: true });

    if (error) {
      toast.error('Erro ao carregar horários');
    } else {
      setOverrides((data || []) as Override[]);
    }
    setIsLoading(false);
  };

  const overrideMap = useMemo(() => {
    const m = new Map<string, Override>();
    overrides.forEach(o => m.set(o.date, o));
    return m;
  }, [overrides]);

  // Sync form with selected date
  useEffect(() => {
    if (!selectedDate) return;
    const key = formatDateKey(selectedDate);
    const existing = overrideMap.get(key);
    if (existing) {
      setMorning(existing.morning_enabled);
      setAfternoon(existing.afternoon_enabled);
      setSpecial(existing.special_enabled);
      setNote(existing.note || '');
    } else {
      // Defaults baseados no dia da semana
      const day = selectedDate.getDay();
      // Padrão da loja: domingo fechado, sábado só especial, seg-sex manhã+tarde (segunda só tarde)
      setMorning(day >= 2 && day <= 5);
      setAfternoon(day >= 1 && day <= 5);
      setSpecial(day === 6);
      setNote(getHolidayName(selectedDate) || '');
    }
  }, [selectedDate, overrideMap]);

  const handleSave = async () => {
    if (!selectedDate) return;
    setIsSaving(true);
    const dateKey = formatDateKey(selectedDate);
    const existing = overrideMap.get(dateKey);

    const payload = {
      date: dateKey,
      morning_enabled: morning,
      afternoon_enabled: afternoon,
      special_enabled: special,
      note: note.trim() || null,
    };

    let error;
    if (existing) {
      const res = await supabase
        .from('delivery_schedule_overrides')
        .update(payload)
        .eq('id', existing.id);
      error = res.error;
    } else {
      const res = await supabase
        .from('delivery_schedule_overrides')
        .insert(payload);
      error = res.error;
    }

    if (error) {
      toast.error('Erro ao salvar: ' + error.message);
    } else {
      toast.success('Horários salvos!');
      await fetchOverrides();
    }
    setIsSaving(false);
  };

  const handleReset = async () => {
    if (!selectedDate) return;
    const dateKey = formatDateKey(selectedDate);
    const existing = overrideMap.get(dateKey);
    if (!existing) {
      toast.info('Esta data já usa o padrão.');
      return;
    }
    if (!confirm('Remover regra personalizada e voltar ao padrão para esta data?')) return;

    const { error } = await supabase
      .from('delivery_schedule_overrides')
      .delete()
      .eq('id', existing.id);

    if (error) {
      toast.error('Erro ao remover');
    } else {
      toast.success('Voltou ao padrão!');
      await fetchOverrides();
    }
  };

  const holidayDates = useMemo(
    () => Object.keys(BRAZILIAN_HOLIDAYS).map(s => {
      const [y, m, d] = s.split('-').map(Number);
      return new Date(y, m - 1, d);
    }),
    []
  );

  const overrideDates = useMemo(
    () => overrides.map(o => {
      const [y, m, d] = o.date.split('-').map(Number);
      return new Date(y, m - 1, d);
    }),
    [overrides]
  );

  const selectedKey = selectedDate ? formatDateKey(selectedDate) : '';
  const selectedHoliday = selectedDate ? getHolidayName(selectedDate) : null;
  const hasOverride = !!overrideMap.get(selectedKey);

  // Próximas datas com regras
  const upcomingOverrides = useMemo(() => {
    const todayKey = formatDateKey(new Date());
    return overrides.filter(o => o.date >= todayKey).slice(0, 10);
  }, [overrides]);

  return (
    <div className="p-4 lg:p-8 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl lg:text-3xl font-serif font-bold text-foreground flex items-center gap-2">
          <CalendarDays className="text-primary" /> Horários de Entrega
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Clique em uma data do calendário para liberar ou bloquear os horários daquele dia.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Calendar */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Calendário</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="animate-spin text-primary" />
              </div>
            ) : (
              <>
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  locale={ptBR}
                  modifiers={{
                    holiday: holidayDates,
                    override: overrideDates,
                  }}
                  modifiersClassNames={{
                    holiday: 'text-destructive font-semibold',
                    override: 'ring-2 ring-primary ring-offset-1 rounded-md',
                  }}
                  className={cn('p-3 pointer-events-auto rounded-md border')}
                />
                <div className="flex flex-wrap gap-3 mt-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded bg-destructive/20 border border-destructive" />
                    Feriado nacional
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded ring-2 ring-primary" />
                    Regra personalizada
                  </span>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Editor */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Clock size={20} />
              {selectedDate
                ? format(selectedDate, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })
                : 'Selecione uma data'}
            </CardTitle>
            {selectedHoliday && (
              <p className="text-sm text-destructive font-medium">🇧🇷 {selectedHoliday}</p>
            )}
            {hasOverride && (
              <p className="text-xs text-primary">✓ Esta data já tem horários personalizados</p>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg border bg-card">
              <div>
                <Label className="font-medium">Manhã</Label>
                <p className="text-xs text-muted-foreground">9h às 13h</p>
              </div>
              <Switch checked={morning} onCheckedChange={setMorning} />
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg border bg-card">
              <div>
                <Label className="font-medium">Tarde</Label>
                <p className="text-xs text-muted-foreground">14h às 18h</p>
              </div>
              <Switch checked={afternoon} onCheckedChange={setAfternoon} />
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg border bg-card">
              <div>
                <Label className="font-medium">Horário Especial</Label>
                <p className="text-xs text-muted-foreground">9h às 14h</p>
              </div>
              <Switch checked={special} onCheckedChange={setSpecial} />
            </div>

            <div>
              <Label htmlFor="note" className="text-sm">Observação (opcional)</Label>
              <Input
                id="note"
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder="Ex: Feriado, Dia das Mães..."
                maxLength={100}
                className="mt-1"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                onClick={handleSave}
                disabled={isSaving || !selectedDate}
                className="flex-1 gap-2"
              >
                {isSaving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
                Salvar
              </Button>
              {hasOverride && (
                <Button
                  variant="outline"
                  onClick={handleReset}
                  disabled={isSaving}
                  className="gap-2"
                >
                  <RotateCcw size={16} />
                  Resetar
                </Button>
              )}
            </div>

            {!morning && !afternoon && !special && (
              <p className="text-xs text-destructive bg-destructive/10 p-2 rounded">
                ⚠️ Nenhum horário selecionado: a entrega ficará bloqueada nesta data.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Próximas regras */}
      {upcomingOverrides.length > 0 && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-lg">Próximas datas com regras personalizadas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {upcomingOverrides.map(o => {
                const [y, m, d] = o.date.split('-').map(Number);
                const dt = new Date(y, m - 1, d);
                const slots = [
                  o.morning_enabled && 'Manhã',
                  o.afternoon_enabled && 'Tarde',
                  o.special_enabled && 'Especial',
                ].filter(Boolean).join(' • ') || 'Bloqueado';
                return (
                  <button
                    key={o.id}
                    onClick={() => setSelectedDate(dt)}
                    className="w-full text-left p-3 rounded-lg border hover:bg-accent transition-colors flex items-center justify-between"
                  >
                    <div>
                      <p className="font-medium text-sm">
                        {format(dt, "EEE, dd/MM/yyyy", { locale: ptBR })}
                      </p>
                      {o.note && <p className="text-xs text-muted-foreground">{o.note}</p>}
                    </div>
                    <span className={cn(
                      "text-xs font-medium px-2 py-1 rounded",
                      slots === 'Bloqueado'
                        ? 'bg-destructive/10 text-destructive'
                        : 'bg-primary/10 text-primary'
                    )}>
                      {slots}
                    </span>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AdminSchedule;
