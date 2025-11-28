# Never Brick Again

**Calculadora de Consistência Yu-Gi-Oh**

Uma ferramenta matemática para otimizar a construção de decks de Yu-Gi-Oh, calculando probabilidades de abrir mãos jogáveis.

## Como Usar

### Configuração Básica

1. **Tamanho do Deck**: Ajuste entre 40-60 cartas (recomendado: 40)
2. **Ordem de Turno**: Escolha se está jogando primeiro (5 cartas) ou segundo (6 cartas)

### Tipos de Cartas

#### **1-Card Combo**
Cartas que sozinhas iniciam o engine do seu deck.
- **Exemplo**: Aleister the Invoker, Rescue-ACE Air Lifter
- **Como preencher**: Digite o número total de cartas 1-card combo no deck
  - Ex: 3x Aleister + 3x Magical Meltdown + 3x Invocation = **9**

#### **2-Card Combo** ⚠️ IMPORTANTE
Combinações específicas de 2 cartas diferentes que juntas iniciam o engine.
- **Exemplo**: 3x Card A + 3x Card B formam um combo
- **Como preencher**: Digite o **TOTAL de cartas** que formam os combos de 2 cartas
  - ✅ Correto: 3x Snake-Eye Ash + 3x Snake-Eye Oak = **6**
  - ❌ Errado: Não digite "1" (número de combinações)

Importante: O cálculo assume distribuição igual (ex: 3+3, 2+2). Se você roda quantidades diferentes (ex: 3+1), o resultado será aproximado.

#### Cartas Brick
Cartas que não fazem nada sozinhas na mão de abertura.
- **Exemplo**: Garnet em decks Brilliant Fusion

#### Handtraps
Cartas para interromper o adversário.
- **Exemplo**: Ash Blossom, Maxx "C", Nibiru

#### Extenders
Cartas que permitem continuar o combo após sofrer uma negação.
- **Exemplo**: Cartas que dão +1, recovery cards

#### Board Breakers
Cartas que quebram tabuleiros estabelecidos.
- **Exemplo**: Dark Ruler No More, Lightning Storm, Evenly Matched

## Interpretando os Resultados

### Probabilidades Principais
- **Pelo menos 1-Card Combo**: Chance de abrir pelo menos 1 carta que inicia o engine
- **Pelo menos 2-Card Combo**: Chance de abrir ambas as peças de um combo de 2 cartas
- **Iniciar Engine**: Chance geral de ter uma mão jogável (combina 1-card e 2-card)

### Notas do Deck (0-10)
- **Jogando Primeiro**: Foca em probabilidade de combo e penaliza bricks
- **Jogando Segundo**: Considera handtraps, board breakers e combos

### Brick Rate
Probabilidade de **NÃO** conseguir iniciar o engine (mão bricked).
- Idealmente < 30%

## Dicas de Deckbuilding

### Tamanho do Deck
Quanto mais próximo de 40 seu deck for, maior a chance de ver cartas importantes.

### 1-Card Combos
Mais consistente que 2-card combos. Tente ter 9-12 cartas.

### Proporções de Cópias
- **3 cópias**: Cartas essenciais que você quer ver toda partida
- **2 cópias**: Cartas importantes mas não críticas
- **1 cópia**: Cartas situacionais ou searcháveis

### Estratégia por Turno

Jogando Primeiro:
- Priorize combos
- Minimize bricks
- Handtraps são menos críticas

Jogando Segundo:
- Procure equilíbrio entre handtraps, board breakers e combos
- Board breakers são essenciais
- Extenders ajudam a jogar através de interrupções

## Tecnologia

- HTML5, CSS3, JavaScript (Vanilla)
- Plotly.js para gráficos
- Matemática: Distribuição Hipergeométrica
- Hospedagem: GitHub Pages

## Licença

Projeto open-source para a comunidade Yu-Gi-Oh.

---

## Autor

Desenvolvido por Johann Palheiros para a comunidade Yu-Gi-Oh.

Se você achou este projeto útil, considere dar uma estrela no GitHub!
