# Farma Campos · Comparativo de Compras

Painel da Resilcon Contabilidade Consultiva para a Farma Campos: compara **compra fora do estado** x **compra em São Paulo**
(custo, impostos a pagar, fluxo de caixa e melhor compra), reproduzindo a planilha corrigida de comparativo de compras.

```powershell
npm install
npm run dev          # http://localhost:5180
npm run test:engine  # confere o motor contra os valores da planilha
npm run build
```

## Regras

- Compra: o PIS/COFINS incide sobre o preço sem o ICMS. Custo líquido = preço − ICMS − PIS/COFINS − CBS − IBS (todos viram crédito).
- Venda: ICMS pelo percentual editável; PIS/COFINS sobre o preço sem o ICMS. Impostos a pagar = imposto da venda − crédito da compra.
- Fluxo de caixa: margem bruta = receita − impostos a pagar − fornecedor (preço de compra). Melhor compra = maior margem; empate vai para São Paulo.
- Ponto de equilíbrio = preço de compra em São Paulo que iguala o custo da compra fora do estado.
- Produto **Medicamento** zera PIS/COFINS (compra e venda, nas duas colunas); **Perfumaria-Outros** volta a 9,25%. Os percentuais seguem editáveis.
- O IBS não existe na planilha; é tratado como o CBS.

Projeto independente do painel Metrô Farma.
