# Farma Campos · Comparativo de Compras

Painel da Resilcon Contabilidade Consultiva para a Farma Campos: compara **compra fora do estado** x **compra em São Paulo**
(custo, impostos a pagar, DRE e melhor compra), reproduzindo a planilha `Comparativo de Compras.xlsx`.

```powershell
npm install
npm run dev          # http://localhost:5180
npm run test:engine  # confere o motor contra os valores da planilha
npm run build
```

## Regras

- Custo = preço de compra − ICMS − PIS/COFINS (o CBS da compra **não** gera crédito, como na planilha).
- Impostos a pagar = imposto da venda − imposto da compra (ICMS e PIS/COFINS); CBS = CBS da venda.
- Margem bruta = receita − impostos − custo. Melhor compra = maior margem; empate vai para São Paulo.
- Produto **Medicamento** zera PIS/COFINS (compra e venda, nas duas colunas); **Perfumaria-Outros** volta a 9,25%. Os percentuais seguem editáveis.
- Diferença em relação à planilha: o ICMS da venda usa o percentual editável (a planilha usava 0,18 fixo na fórmula).

Projeto independente do painel Metrô Farma. Sem publicação no GitHub até aprovação.
