// ============================================================
// Todo o conteúdo do site fica aqui.
// Para adicionar um projeto, copie um bloco { ... } e troque os textos.
// ============================================================

const PROJETOS = [
  {
    nome: "Hubs de Entrega",
    resumo: "Decide onde abrir hubs de entrega em São Paulo gastando o mínimo, e usa IA para explicar cada decisão.",
    tipos: ["Dados e IA"],
    imagem: "img/hubs.jpg",
    problema: "Abrir muitos hubs encurta as entregas, mas aumenta o aluguel. Abrir poucos economiza no aluguel, mas deixa bairros fora do prazo.",
    solucao: "Um modelo de otimização (MILP) escolhe quais dos 14 hubs abrir e quem atende cada um dos 40 bairros. Depois, a IA generativa responde perguntas e escreve um resumo executivo usando só os números do modelo. Os dados são fictícios.",
    tecnologias: ["Python", "PuLP", "Streamlit", "IA generativa"],
    site: "https://appentregas.streamlit.app",
    codigo: "https://github.com/isabella-cavalcanti/hubs-de-entrega"
  },
  {
    nome: "Caderneta",
    resumo: "App de finanças pessoais que lê a fatura do cartão e mostra para onde o dinheiro foi. Parentes e amigos também usam.",
    tipos: ["Dados e IA", "Dia a dia"],
    imagem: "img/caderneta.jpg",
    problema: "Eu queria controlar meus gastos, mas na planilha não dava para simplesmente jogar a fatura e ter tudo calculado.",
    solucao: "A Caderneta importa a fatura em CSV ou OFX, distribui as parcelas nos meses certos, mostra dashboards e avisa antes de o orçamento estourar. Os dados ficam só no navegador de cada pessoa.",
    tecnologias: ["HTML", "CSS", "JavaScript"],
    site: "https://isabella-cavalcanti.github.io/Caderneta/",
    codigo: "https://github.com/isabella-cavalcanti/Caderneta"
  },
  {
    nome: "WomanTech",
    resumo: "O site do projeto de extensão que aproxima mulheres da tecnologia, com cursos, certificados e portal das integrantes.",
    tipos: ["Impacto social", "Faculdade"],
    imagem: "img/womantech.jpg",
    problema: "O site antigo apresentava o projeto, mas não tinha cursos, portal das integrantes nem certificados.",
    solucao: "Idealizei e desenvolvi o site novo a partir do antigo, da Ana Clara Pereira, que também testou e validou. Ele tem login por papel, prova corrigida no banco de dados, certificado que qualquer pessoa pode verificar e recursos de acessibilidade. A Giulia Neia fez o formulário de contato e a Nicole Guedes ajudou na ideia.",
    tecnologias: ["HTML", "CSS", "JavaScript", "SQL", "Supabase"],
    site: "https://isabella-cavalcanti.github.io/WomanTechSite/",
    codigo: "https://github.com/isabella-cavalcanti/WomanTechSite"
  },
  {
    nome: "FloodMap",
    resumo: "Startup criada na faculdade contra enchentes, com sensores em bueiros, alertas por região e rotas seguras.",
    tipos: ["Impacto social", "Faculdade"],
    imagem: "img/floodmap.jpg",
    problema: "Os alertas de enchente são genéricos: não dizem se a sua rua está em risco nem por onde sair.",
    solucao: "Projetamos sensores que medem o nível da água e o lixo nos bueiros, ligados a um app com mapa e alertas. Fui a Diretora de Tecnologia do grupo e desenvolvi o site e o protótipo do app. A equipe tinha também Giulia Cavalheri, Nicole Molina e Leticia Patricio.",
    tecnologias: ["HTML", "CSS", "JavaScript"],
    site: "https://isabella-cavalcanti.github.io/FloodMap1.0/",
    codigo: "https://github.com/isabella-cavalcanti/FloodMap1.0"
  },
  {
    nome: "Rota Certa",
    resumo: "App para entregador: importa a planilha do dia, monta a rota e mostra o número da parada ao bipar o pacote.",
    tipos: ["Dia a dia"],
    imagem: "img/rota-certa.jpg",
    problema: "Quem entrega muitos pacotes por dia perde tempo separando tudo por rua e procurando a próxima parada.",
    solucao: "O app agrupa os pacotes por rua, numera as paradas e lê a etiqueta com a câmera. Sem planilha, ele lê o endereço da própria etiqueta. Cada parada abre direto no Waze ou no Google Maps.",
    tecnologias: ["HTML", "CSS", "JavaScript", "OCR", "OpenStreetMap"],
    site: "https://isabella-cavalcanti.github.io/rota-certa/",
    codigo: "https://github.com/isabella-cavalcanti/rota-certa"
  },
  {
    nome: "Estudo de Modelagem",
    resumo: "Material interativo que fiz para estudar com a turma: cada método é um quadro que muda passo a passo.",
    tipos: ["Faculdade"],
    imagem: "img/estudo.jpg",
    problema: "Nos métodos de transporte é fácil se perder no meio das contas.",
    solucao: "A pessoa aperta Próximo, a célula da vez fica destacada e as contas aparecem uma embaixo da outra, com os mesmos exemplos da aula.",
    tecnologias: ["HTML", "CSS", "JavaScript"],
    site: "https://isabella-cavalcanti.github.io/estudo-de-modelagem/",
    codigo: "https://github.com/isabella-cavalcanti/estudo-de-modelagem"
  },
  {
    nome: "Calendário do Semestre",
    resumo: "Provas, entregas e grade de aulas da turma num lugar só, em calendário ou em lista.",
    tipos: ["Faculdade", "Dia a dia"],
    imagem: "img/calendario.jpg",
    problema: "São seis disciplinas, cada uma com suas provas, atividades e entregas para acompanhar.",
    solucao: "Um calendário com cor por disciplina e tipo de evento, grade fixa da semana e modo escuro. Funciona no celular.",
    tecnologias: ["HTML", "CSS", "JavaScript"],
    site: "https://isabella-cavalcanti.github.io/calendario-2-semestre-2026/",
    codigo: "https://github.com/isabella-cavalcanti/calendario-2-semestre-2026"
  }
];

// Só trabalho: aparece na seção Trajetória
const TRABALHOS = [
  { periodo: "Jun 2025 a jun 2026", inicio: "2025-06", cargo: "Jovem Aprendiz", lugar: "Mercado Livre, segurança eletrônica",
    texto: "Meu primeiro emprego. Foi onde aprendi como funciona um ambiente profissional, com prazos, prioridades e gente esperando uma resposta.",
    atividades: [
      "Atendia chamados da área de segurança eletrônica e dava retorno a quem abriu",
      "Fazia o acompanhamento (follow-up) das demandas para nada ficar parado",
      "Conduzia reuniões com os clientes para entender o pedido e alinhar os próximos passos",
      "Organizava os chamados no Jira e a documentação no Confluence"
    ],
    aprendi: "Comunicação com o cliente, organização e responsabilidade com prazo.",
    ferramentas: ["Jira", "Confluence"] },
  { periodo: "Jun 2026 até hoje", inicio: "2026-06", cargo: "Estagiária de Analytics", lugar: "Bradesco, Governança e Riscos Não Financeiros",
    texto: "Comecei em modelagem e hoje estou em BI, transformando as demandas da área em painéis que apoiam decisões.",
    atividades: [
      "Crio painéis no Power BI, do pedido no Jira até a validação dos dados",
      "Cuido da sustentação dos painéis que já existem, com atualização de bases e correções",
      "Trato e consulto dados com SQL, Python e PySpark no Databricks",
      "Atualizo as regras de acesso dos painéis (RLS), para cada pessoa ver só o que pode",
      "Documento os painéis no Confluence, para o time conseguir dar continuidade"
    ],
    aprendi: "Entender a necessidade de quem pede, cuidar da qualidade do dado e trabalhar com informação sensível.",
    ferramentas: ["Power BI", "SQL", "Python", "PySpark", "Databricks", "Jira", "Confluence"] }
];

// Extensão e faculdade: aparece na seção Além do trabalho
const PARTICIPACOES = [
  { nome: "Representante de sala", papel: "Porta-voz da turma", periodo: "Ciência da Computação, Mackenzie",
    texto: "Levo as demandas da sala adiante, medio conflitos e ajudo a turma a tomar decisões. Também cuido da organização: montei o calendário geral do semestre e materiais de estudo para todos.",
    habilidades: ["Comunicação", "Mediação de conflitos", "Tomada de decisão", "Organização"] },
  { nome: "WomanTech", papel: "Team leader e focal", periodo: "Desde o 1º semestre de 2026",
    texto: "Entrei como integrante e hoje sou o ponto de apoio de todos os grupos do projeto, que aproxima mulheres da tecnologia. Tiro dúvidas, conduzo as reuniões de feedback e desenvolvi o site novo.",
    habilidades: ["Liderança", "Feedback", "Gestão de entregas", "Trabalho em equipe"] },
  { nome: "Monitoria", papel: "Monitora de Lógica Matemática", periodo: "2º semestre de 2026",
    texto: "Tiro dúvidas e ajudo a turma a entender uma matéria bem abstrata. Por iniciativa própria, preparo e apresento revisões antes das listas e provas.",
    habilidades: ["Didática", "Escuta", "Iniciativa", "Apresentação em público"] }
];

const FERRAMENTAS = [
  { nome: "SQL", area: "Dados", onde_uso: "Bradesco e WomanTech" },
  { nome: "Python", area: "Dados", onde_uso: "Bradesco e Hubs de Entrega" },
  { nome: "PySpark", area: "Dados", onde_uso: "Bradesco" },
  { nome: "Databricks", area: "Dados", onde_uso: "Bradesco" },
  { nome: "Power BI", area: "BI", onde_uso: "Bradesco" },
  { nome: "Excel", area: "BI", onde_uso: "Bradesco" },
  { nome: "PuLP (MILP)", area: "Otimização", onde_uso: "Hubs de Entrega" },
  { nome: "Streamlit", area: "Dados", onde_uso: "Hubs de Entrega" },
  { nome: "IA generativa", area: "IA", onde_uso: "Hubs de Entrega" },
  { nome: "HTML e CSS", area: "Web", onde_uso: "Todos os sites" },
  { nome: "JavaScript", area: "Web", onde_uso: "Todos os sites" },
  { nome: "Supabase", area: "Web", onde_uso: "WomanTech" },
  { nome: "Git e GitHub", area: "Web", onde_uso: "Todos os projetos" },
  { nome: "Jira e Confluence", area: "Organização", onde_uso: "Bradesco e Mercado Livre" }
];

const CERTIFICADOS = [
  { curso: "Capacita AI", instituicao: "Bradesco" },
  { curso: "Estatística e Probabilidade", instituicao: "Tech Academy Bradesco" },
  { curso: "Governança de Dados", instituicao: "Tech Academy Bradesco" },
  { curso: "Excel básico, intermediário e avançado", instituicao: "Fundação Bradesco" },
  { curso: "PowerPoint", instituicao: "Fundação Bradesco" },
  { curso: "Word", instituicao: "Fundação Bradesco" }
];

// Dados do mapa: os mesmos do projeto Hubs de Entrega (fictícios).
// [bairro, latitude, longitude, pedidos por dia]
const BAIRROS = [
  ["Pinheiros", -23.567, -46.693, 176],
  ["Vila Madalena", -23.553, -46.691, 134],
  ["Itaim Bibi", -23.585, -46.678, 185],
  ["Moema", -23.601, -46.665, 170],
  ["Vila Mariana", -23.589, -46.634, 118],
  ["Bela Vista", -23.561, -46.646, 115],
  ["Consolação", -23.554, -46.659, 138],
  ["Perdizes", -23.537, -46.678, 131],
  ["Lapa", -23.522, -46.704, 102],
  ["Butantã", -23.571, -46.723, 76],
  ["Morumbi", -23.6, -46.72, 94],
  ["Campo Belo", -23.623, -46.669, 111],
  ["Brooklin", -23.615, -46.693, 120],
  ["Santo Amaro", -23.654, -46.709, 116],
  ["Saúde", -23.618, -46.638, 108],
  ["Ipiranga", -23.589, -46.607, 92],
  ["Aclimação", -23.572, -46.629, 106],
  ["Liberdade", -23.558, -46.635, 106],
  ["Sé", -23.55, -46.634, 94],
  ["República", -23.543, -46.642, 118],
  ["Santa Cecília", -23.537, -46.651, 116],
  ["Barra Funda", -23.525, -46.665, 78],
  ["Bom Retiro", -23.526, -46.639, 78],
  ["Santana", -23.502, -46.625, 100],
  ["Tucuruvi", -23.48, -46.603, 65],
  ["Casa Verde", -23.507, -46.656, 65],
  ["Freguesia do Ó", -23.499, -46.697, 72],
  ["Mooca", -23.56, -46.599, 124],
  ["Brás", -23.544, -46.616, 71],
  ["Belém", -23.541, -46.59, 71],
  ["Tatuapé", -23.54, -46.576, 170],
  ["Vila Prudente", -23.585, -46.58, 81],
  ["Penha", -23.527, -46.543, 80],
  ["Vila Formosa", -23.565, -46.545, 61],
  ["Jabaquara", -23.643, -46.643, 91],
  ["Cambuci", -23.568, -46.618, 77],
  ["Jardim Paulista", -23.571, -46.664, 168],
  ["Vila Olímpia", -23.596, -46.685, 138],
  ["Higienópolis", -23.545, -46.656, 107],
  ["Água Branca", -23.524, -46.687, 73]
];
// [hub, latitude, longitude, custo por dia, capacidade]
const HUBS = [
  ["Pinheiros", -23.567, -46.693, 2600, 750],
  ["Itaim Bibi", -23.585, -46.678, 3000, 750],
  ["Vila Mariana", -23.589, -46.634, 2200, 700],
  ["Consolação", -23.554, -46.659, 2400, 650],
  ["Lapa", -23.522, -46.704, 1500, 650],
  ["Santo Amaro", -23.654, -46.709, 1600, 700],
  ["Saúde", -23.618, -46.638, 1700, 600],
  ["Mooca", -23.56, -46.599, 1700, 700],
  ["Tatuapé", -23.54, -46.576, 1800, 700],
  ["Santana", -23.502, -46.625, 1500, 650],
  ["Barra Funda", -23.525, -46.665, 1400, 750],
  ["Brooklin", -23.615, -46.693, 2100, 650],
  ["Penha", -23.527, -46.543, 1200, 550],
  ["Butantã", -23.571, -46.723, 1400, 550]
];
