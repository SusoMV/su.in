import { monthNamesGl } from "@/lib/format";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
interface Props {
  mes?: number;
  ano?: number;
  onChange: (next: {
    mes?: number;
    ano?: number;
  }) => void;
  onLoad?: () => void;
}
export default function MonthYearPicker({
  mes,
  ano,
  onChange,
  onLoad
}: Props) {
  const years = Array.from({
    length: 10
  }, (_, i) => 2021 + i);
  return <div className="flex gap-3 items-center">
      <Select value={mes?.toString() || "all"} onValueChange={value => onChange({
      mes: value === "all" ? undefined : parseInt(value),
      ano
    })}>
        <SelectTrigger className="w-40">
          <SelectValue placeholder="Mes" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos os meses</SelectItem>
          {monthNamesGl.map((name, index) => <SelectItem key={index + 1} value={(index + 1).toString()}>
              {name}
            </SelectItem>)}
        </SelectContent>
      </Select>
      
      <Select value={ano?.toString() || "all"} onValueChange={value => onChange({
      mes,
      ano: value === "all" ? undefined : parseInt(value)
    })}>
        <SelectTrigger className="w-32">
          <SelectValue placeholder="Ano" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos</SelectItem>
          {years.map(year => <SelectItem key={year} value={year.toString()}>
              {year}
            </SelectItem>)}
        </SelectContent>
      </Select>
      
      {onLoad && <Button variant="outline" onClick={onLoad} className="bg-[#0070c0] text-white">
          Cargar
        </Button>}
    </div>;
}