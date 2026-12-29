"""Gera a planilha de revisão de um lote a partir dos CSVs de data/curation.

Uso: python tools/catalog/build_roster_workbook.py lote_02 outputs/lote-02-curadoria/curadoria_lote_02.xlsx
Os CSVs são a fonte. O que for editado na planilha não volta para eles.
"""
import csv
import sys
from pathlib import Path

from openpyxl import Workbook
from openpyxl.formatting.rule import CellIsRule, ColorScaleRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

ROOT = Path(__file__).resolve().parents[2]
prefix, output = sys.argv[1], ROOT / sys.argv[2]


def read(name):
    with open(ROOT / 'data' / 'curation' / f'{prefix}_{name}.csv', encoding='utf-8-sig', newline='') as handle:
        return list(csv.DictReader(handle, delimiter=';'))


progress, slots = read('roster_progress'), read('roster_slots')
batch = progress[0]['batch']
LABELS = {
    'batch': 'Lote', 'order': 'Ordem', 'trainer_moment_id': 'ID do momento', 'trainer_name': 'Treinador e momento',
    'media': 'Mídia', 'series': 'Série', 'arc': 'Arco', 'battle': 'Batalha', 'roster_size': 'Tamanho',
    'status': 'Status', 'rule': 'Regra', 'source_url': 'Fonte', 'notes': 'Notas', 'slot': 'Slot',
    'pokedex_id': 'Pokédex', 'species': 'Espécie', 'form': 'Forma', 'display_name': 'Nome exibido',
    'source_kind': 'Origem', 'rating': 'Rating', 'offense': 'Ataque', 'defense': 'Defesa', 'speed': 'Velocidade',
    'performance_bonus': 'Bônus', 'types': 'Tipos', 'roles': 'Funções', 'primary_role': 'Função principal',
    'is_apex': 'Ás', 'canonical_status': 'Status canônico',
}
WIDTHS = {
    'batch': 7, 'order': 8, 'trainer_moment_id': 31, 'trainer_name': 46, 'media': 10, 'series': 21, 'arc': 31,
    'battle': 42, 'roster_size': 10, 'status': 12, 'rule': 19, 'source_url': 48, 'notes': 72, 'slot': 7,
    'pokedex_id': 10, 'species': 14, 'form': 10, 'display_name': 20, 'source_kind': 13, 'rating': 9, 'offense': 9,
    'defense': 9, 'speed': 11, 'performance_bonus': 8, 'types': 17, 'roles': 21, 'primary_role': 17, 'is_apex': 7,
    'canonical_status': 16,
}
NUMERIC = {'batch', 'order', 'roster_size', 'slot', 'pokedex_id', 'rating', 'offense', 'defense', 'speed', 'performance_bonus'}
FIRST = 6
HEADER = 5
line = Side(style='thin', color='D9D9D9')
fill = lambda color: PatternFill('solid', fgColor=color)

book = Workbook()


def sheet(title, color, heading, subtitle, headers, widths, freeze):
    ws = book.create_sheet(title)
    ws.sheet_view.showGridLines = False
    ws.sheet_properties.tabColor = color
    ws['A2'], ws['A3'] = heading, subtitle
    ws['A2'].font = Font(name='Arial', size=15, bold=True, color='1F1F1F')
    ws['A3'].font = Font(name='Arial', size=10, italic=True, color='666666')
    for column, (label, width) in enumerate(zip(headers, widths), 1):
        cell = ws.cell(HEADER, column, label)
        cell.fill, cell.font = fill('8E2F27'), Font(name='Arial', size=10, bold=True, color='FFFFFF')
        cell.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)
        ws.column_dimensions[get_column_letter(column)].width = width
    ws.row_dimensions[HEADER].height = 30
    ws.freeze_panes = freeze
    ws.page_setup.orientation, ws.page_setup.fitToWidth, ws.page_setup.fitToHeight = 'landscape', 1, 0
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.print_title_rows = f'{HEADER}:{HEADER}'
    return ws


def style(ws, last_row, columns, wrap=(), center=()):
    for row in ws.iter_rows(min_row=FIRST, max_row=last_row, max_col=columns):
        for cell in row:
            cell.font = Font(name='Arial', size=10, bold=cell.font.bold, color=cell.font.color)
            cell.border = Border(bottom=line)
            cell.alignment = Alignment(vertical='center', wrap_text=cell.column in wrap,
                                       horizontal='center' if cell.column in center else None)


progress_columns, slot_columns = list(progress[0]), list(slots[0])
letter = {name: get_column_letter(slot_columns.index(name) + 1) for name in slot_columns}
last_slot = FIRST + len(slots) - 1
span = lambda name: f"'Slots Pokémon'!${letter[name]}${FIRST}:${letter[name]}${last_slot}"

# Revisão: uma linha por momento, com espaço para a decisão.
review = sheet('Revisão', '375623', f'Curadoria de times: lote {int(batch):02d}',
               'Preencha as colunas amarelas: APROVADO, REVISAR ou REJEITADO, e um comentário se quiser. Exemplo: REVISAR, "trocar o ás".',
               ['Ordem', 'Treinador e momento', 'Batalha', 'Time (rating)', 'Ás', 'Pokémon', 'Rating médio', 'Fase no jogo', 'Decisão', 'Comentário'],
               [8, 34, 32, 52, 18, 10, 10, 20, 14, 40], 'C6')
for index, moment in enumerate(progress):
    row = FIRST + index
    team_rows = [FIRST + i for i, slot in enumerate(slots) if slot['trainer_moment_id'] == moment['trainer_moment_id']]
    ref = lambda name, r: f"'Slots Pokémon'!{letter[name]}{r}"
    team = '&", "&'.join(f'{ref("display_name", r)}&" "&{ref("rating", r)}' for r in team_rows)
    apex = next(r for r in team_rows if slots[r - FIRST]['is_apex'] == 'true')
    key = f"Progresso!$C${row}"
    values = [
        int(moment['order']), moment['trainer_name'], moment['battle'], f'={team}', f'={ref("display_name", apex)}',
        f'=COUNTIF({span("trainer_moment_id")},{key})', f'=AVERAGEIF({span("trainer_moment_id")},{key},{span("rating")})',
        f'=IF(G{row}<=82,"Grupos",IF(AND(G{row}<90.5,F{row}>=4),"Oitavas e quartas",IF(AND(G{row}>=90.5,F{row}=6),"Semifinal e final","Só no draft")))',
    ]
    for column, value in enumerate(values, 1):
        review.cell(row, column, value)
    if moment['status'] != 'PROPOSTO':
        review.cell(row, 9, moment['status'])
    review.cell(row, 2).font = Font(bold=True)
    review.cell(row, 7).number_format = '0.0'
    review.cell(row, 9).fill = review.cell(row, 10).fill = fill('FFF2CC')
    review.row_dimensions[row].height = 42
last = FIRST + len(progress) - 1
style(review, last, 10, wrap={2, 3, 4, 8, 10}, center={1, 6, 7, 8, 9})
choice = DataValidation(type='list', formula1='"APROVADO,REVISAR,REJEITADO"', allow_blank=True)
review.add_data_validation(choice)
choice.add(f'I{FIRST}:I{last}')
review.cell(last + 2, 1, 'Fase no jogo segue as faixas atuais de app/src/data/trainerRegistry.ts: até 82 na fase de grupos; '
            'abaixo de 90,5 com 4 ou mais Pokémon nas oitavas e quartas; 90,5 ou mais com 6 Pokémon na semifinal e final.'
            ).font = Font(name='Arial', size=9, italic=True, color='666666')


def table(title, color, heading, subtitle, columns, rows, freeze):
    ws = sheet(title, color, heading, subtitle, [LABELS[name] for name in columns], [WIDTHS[name] for name in columns], freeze)
    for index, data in enumerate(rows):
        for column, name in enumerate(columns, 1):
            value = data[name]
            if name in NUMERIC:
                value = int(value)
            elif name == 'is_apex':
                value = 'Sim' if value == 'true' else 'Não'
            cell = ws.cell(FIRST + index, column, value or (0 if name in NUMERIC else None))
            if name == 'source_url':
                cell.hyperlink, cell.font = value, Font(color='0563C1')
    end = FIRST + len(rows) - 1
    number = lambda names: {columns.index(name) + 1 for name in names if name in columns}
    style(ws, end, len(columns), wrap=number(['notes', 'battle']), center=number(NUMERIC | {'is_apex', 'status'}))
    ws.auto_filter.ref = f'A{HEADER}:{get_column_letter(len(columns))}{end}'
    return ws, end


ws, end = table('Progresso', '8E2F27', f'Progresso do lote {int(batch):02d}', 'Uma linha por treinador e momento.', progress_columns, progress, 'E6')
status = get_column_letter(progress_columns.index('status') + 1)
for text, back, front in (('PROPOSTO', 'FFF2CC', '7F6000'), ('APROVADO', 'E2F0D9', '375623')):
    ws.conditional_formatting.add(f'{status}{FIRST}:{status}{end}', CellIsRule(operator='equal', formula=[f'"{text}"'], fill=fill(back), font=Font(bold=True, color=front)))

ws, end = table('Slots Pokémon', 'C55A11', 'Slots de Pokémon: atributos e função tática',
                'Rating = arredondamento de 40% ataque + 35% defesa + 25% velocidade, mais o bônus (1 por nocaute, inclusive duplo, e 1 pelo duelo decisivo).',
                slot_columns, slots, 'E6')
for index, slot in enumerate(slots):
    row = FIRST + index
    ws[f"{letter['rating']}{row}"] = (f"=ROUND((40*{letter['offense']}{row}+35*{letter['defense']}{row}+25*{letter['speed']}{row})/100,0)"
                                      f"+{letter['performance_bonus']}{row}")
ws.conditional_formatting.add(f"{letter['rating']}{FIRST}:{letter['rating']}{end}", ColorScaleRule(
    start_type='min', start_color='FEE2E2', mid_type='percentile', mid_value=50, mid_color='FEF3C7', end_type='max', end_color='DCFCE7'))
ws.conditional_formatting.add(f"{letter['is_apex']}{FIRST}:{letter['is_apex']}{end}", CellIsRule(operator='equal', formula=['"Sim"'], fill=fill('FCE4D6'), font=Font(bold=True, color='9C0006')))

ws = sheet('Escala e regras', '6B7280', 'Escala de rating e regras de curadoria', 'Resumo de docs/curation/PROTOCOLO_TIMES_TREINADORES.md.', ['Item', 'Definição'], [22, 100], 'A6')
RULES = [
    ('60–69', 'Em desenvolvimento'), ('70–79', 'Competitivo regional'), ('80–86', 'Nível de Liga'),
    ('87–92', 'Elite regional'), ('93–96', 'Nível de campeão'), ('97–99', 'Mundial ou ápice'),
    ('Atributos', 'Ataque, defesa e velocidade são avaliação de curadoria, na mesma escala do lote 1. A fonte confirma o time e os resultados, não estes números.'),
    ('Bônus', '1 por nocaute na batalha registrada, inclusive duplo, e 1 para quem vence o duelo decisivo. Máximo de 5.'),
    ('Time curto', 'Batalhas 3 contra 3 ou 4 contra 4 permanecem curtas. Não completar para seis.'),
    ('Aprovação', 'Somente momentos aprovados viram SQL.'),
]
for index, pair in enumerate(RULES):
    for column, value in enumerate(pair, 1):
        ws.cell(FIRST + index, column, value)
style(ws, FIRST + len(RULES) - 1, 2, wrap={2})

del book['Sheet']
output.parent.mkdir(parents=True, exist_ok=True)
book.save(output)
print(f'{output}: {len(progress)} momentos, {len(slots)} Pokémon')
