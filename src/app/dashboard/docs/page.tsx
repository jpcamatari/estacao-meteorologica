"use client";

import { useState } from "react";

type Section = "usuario" | "tecnica";

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="mb-8">
    <h2
      className="font-display font-bold text-lg uppercase tracking-widest mb-4 pb-2 border-b"
      style={{ color: "#f59e0b", borderColor: "#1e3050" }}
    >
      {title}
    </h2>
    <div className="space-y-4">{children}</div>
  </div>
);

const Card = ({ icon, title, children }: { icon: string; title: string; children: React.ReactNode }) => (
  <div className="rounded-xl p-5" style={{ background: "#142035", border: "1px solid #1e3050" }}>
    <div className="flex items-center gap-2 mb-3">
      <span className="text-xl">{icon}</span>
      <h3 className="font-display font-bold text-base" style={{ color: "#e2e8f0" }}>
        {title}
      </h3>
    </div>
    <div className="text-sm space-y-2" style={{ color: "#94a3b8" }}>
      {children}
    </div>
  </div>
);

const Code = ({ children }: { children: React.ReactNode }) => (
  <code
    className="px-1.5 py-0.5 rounded text-xs font-mono"
    style={{ background: "#0f1c2e", color: "#f59e0b", border: "1px solid #1e3050" }}
  >
    {children}
  </code>
);

const CodeBlock = ({ children }: { children: string }) => (
  <pre
    className="rounded-lg p-4 text-xs font-mono overflow-x-auto mt-2"
    style={{ background: "#08111e", color: "#94a3b8", border: "1px solid #1e3050" }}
  >
    {children}
  </pre>
);

const Badge = ({ color, children }: { color: string; children: React.ReactNode }) => (
  <span
    className="inline-block px-2 py-0.5 rounded text-xs font-mono font-bold mr-1"
    style={{ background: `${color}20`, color, border: `1px solid ${color}40` }}
  >
    {children}
  </span>
);

export default function DocsPage() {
  const [activeSection, setActiveSection] = useState<Section>("usuario");

  return (
    <div className="min-h-full p-6" style={{ background: "#08111e" }}>
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-display font-bold text-3xl tracking-tight" style={{ color: "#e2e8f0" }}>
          Documentação
        </h1>
        <p className="text-sm mt-1" style={{ color: "#4a6080" }}>
          E.M. — Estação Meteorológica · Sistema de Monitoramento Climático IoT
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b mb-6" style={{ borderColor: "#1e3050" }}>
        {[
          { id: "usuario" as Section, label: "Guia do Usuário", icon: "👤" },
          { id: "tecnica" as Section, label: "Documentação Técnica", icon: "⚙️" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveSection(tab.id)}
            className="px-5 py-2.5 text-sm font-display font-bold uppercase tracking-wider transition-all relative"
            style={{ color: activeSection === tab.id ? "#f59e0b" : "#4a6080" }}
          >
            <span className="mr-1">{tab.icon}</span>
            {tab.label}
            {activeSection === tab.id && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-t" style={{ background: "#f59e0b" }} />
            )}
          </button>
        ))}
      </div>

      <div className="max-w-4xl">
        {/* ======================== GUIA DO USUÁRIO ======================== */}
        {activeSection === "usuario" && (
          <div className="animate-slide-in">
            <Section title="Visão Geral">
              <Card icon="🌦️" title="O que é o E.M.?">
                <p>
                  O <strong style={{ color: "#e2e8f0" }}>E.M. (Estação Meteorológica)</strong> é um sistema web de
                  monitoramento climático desenvolvido para apoiar equipes de obras civis a céu aberto. Ele fornece dados
                  em tempo real de temperatura, umidade, velocidade do vento e volume de chuvas, além de alertas
                  automáticos sobre condições climáticas críticas.
                </p>
                <p className="mt-2">
                  Os dados são coletados via integração com a <strong style={{ color: "#e2e8f0" }}>API Open-Meteo</strong>,
                  que utiliza informações de satélites e estações meteorológicas oficiais (incluindo o INMET para o Brasil).
                </p>
              </Card>
            </Section>

            <Section title="Primeiros Passos">
              <Card icon="🔐" title="1. Acesso ao Sistema">
                <p>Acesse o sistema pelo navegador e faça login com seu e-mail e senha.</p>
                <p className="mt-2">
                  Caso seja o primeiro acesso, o administrador precisa criar sua conta em{" "}
                  <strong style={{ color: "#e2e8f0" }}>Usuários</strong> e você receberá um código de verificação por
                  e-mail para ativar seu cadastro.
                </p>
                <div className="mt-3 rounded-lg p-3" style={{ background: "#08111e", border: "1px solid #1e3050" }}>
                  <p className="text-xs font-mono" style={{ color: "#4a6080" }}>
                    Acesso inicial de administrador (configuração inicial):
                  </p>
                  <p className="font-mono text-xs mt-1" style={{ color: "#f59e0b" }}>
                    E-mail: admin@iot.com · Senha: admin123
                  </p>
                  <p className="text-xs mt-1" style={{ color: "#ef4444" }}>
                    ⚠️ Troque a senha após o primeiro acesso.
                  </p>
                </div>
              </Card>

              <Card icon="📡" title="2. Cadastrar uma Estação">
                <ol className="list-decimal list-inside space-y-2">
                  <li>No dashboard, clique em <strong style={{ color: "#e2e8f0" }}>+ Estação</strong> (canto superior direito)</li>
                  <li>Informe a <strong style={{ color: "#e2e8f0" }}>cidade</strong> onde a obra está localizada</li>
                  <li>Selecione o <strong style={{ color: "#e2e8f0" }}>protocolo</strong> do dispositivo físico (Wi-Fi, Zigbee ou Bluetooth)</li>
                  <li>Clique em <strong style={{ color: "#e2e8f0" }}>Detectar Estação</strong></li>
                  <li>Confirme o nome e clique em <strong style={{ color: "#e2e8f0" }}>Integrar ao Sistema</strong></li>
                </ol>
                <p className="mt-2">
                  Após o cadastro, o sistema busca automaticamente os dados climáticos da cidade informada.
                </p>
              </Card>

              <Card icon="🔄" title="3. Trocar entre Estações">
                <p>
                  Se você tiver múltiplas estações cadastradas (por exemplo, uma em São Paulo e outra em Campinas),
                  use o <strong style={{ color: "#e2e8f0" }}>seletor de estação</strong> no canto superior direito do
                  dashboard para alternar entre elas.
                </p>
                <p className="mt-2">
                  Todos os dados — cards, gráficos, alertas e previsão — atualizam automaticamente para a estação selecionada.
                </p>
              </Card>
            </Section>

            <Section title="O Dashboard">
              <Card icon="🏠" title="Aba Início">
                <p>Visão geral das condições climáticas atuais:</p>
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li><strong style={{ color: "#e2e8f0" }}>4 cards de métricas:</strong> Temperatura, Umidade, Chuva acumulada e Vento</li>
                  <li><strong style={{ color: "#e2e8f0" }}>Alertas ativos:</strong> aparecem em destaque quando há risco</li>
                  <li><strong style={{ color: "#e2e8f0" }}>Previsão 7 dias:</strong> ícone, temperatura máx/mín e probabilidade de chuva por dia</li>
                  <li><strong style={{ color: "#e2e8f0" }}>Condição atual:</strong> descrição textual do tempo com data e hora</li>
                </ul>
              </Card>

              <Card icon="🌡️" title="Aba Temperatura">
                <ul className="list-disc list-inside space-y-1">
                  <li>Gráfico de linha com histórico das últimas 24 horas</li>
                  <li>Gráfico de previsão para as próximas 48 horas</li>
                  <li>Linha de referência vermelha em 35°C (temperatura crítica)</li>
                  <li>Tabela de faixas de risco: Confortável / Atenção / Crítico</li>
                </ul>
              </Card>

              <Card icon="💧" title="Aba Umidade">
                <ul className="list-disc list-inside space-y-1">
                  <li>Gráfico de área com histórico da umidade relativa</li>
                  <li>Gráfico de probabilidade de chuva nas próximas 48h</li>
                  <li>Linha de referência em 30% (umidade crítica para trabalhadores)</li>
                  <li>Tabela de faixas: Seco/Risco / Atenção / Ideal</li>
                </ul>
              </Card>

              <Card icon="🌧️" title="Aba Chuvas">
                <ul className="list-disc list-inside space-y-1">
                  <li>Gráfico de barras com volume de chuvas dos últimos 7 dias (mm)</li>
                  <li>Gráfico de barras com probabilidade de chuva para os próximos 7 dias</li>
                  <li>Guia de impacto na obra por faixa de precipitação</li>
                </ul>
              </Card>

              <Card icon="📡" title="Aba Estações">
                <ul className="list-disc list-inside space-y-1">
                  <li>Lista de todas as estações cadastradas</li>
                  <li>Status <strong style={{ color: "#10b981" }}>Online</strong> / <strong style={{ color: "#ef4444" }}>Offline</strong> com botão para alternar</li>
                  <li>Cidade, protocolo e última leitura registrada</li>
                  <li>Botão para adicionar nova estação</li>
                </ul>
              </Card>
            </Section>

            <Section title="Sistema de Alertas">
              <Card icon="🚨" title="Alertas Automáticos">
                <p>O sistema monitora continuamente as condições e emite alertas automáticos:</p>
                <div className="mt-3 space-y-2">
                  {[
                    { color: "#ef4444", type: "Temperatura Crítica", condition: "Temperatura > 35°C", action: "Providenciar hidratação e pausas obrigatórias" },
                    { color: "#ef4444", type: "Chuva Intensa", condition: "Precipitação > 20mm", action: "Suspender concretagem, terraplanagem e transportes" },
                    { color: "#f59e0b", type: "Umidade Baixa", condition: "Umidade < 30%", action: "Risco de desidratação — aumentar frequência de pausas" },
                    { color: "#f59e0b", type: "Chuva Prevista", condition: "Probabilidade > 70%", action: "Planejar atividades cobertas e proteger materiais" },
                  ].map((a) => (
                    <div key={a.type} className="rounded-lg p-3" style={{ background: `${a.color}10`, border: `1px solid ${a.color}30` }}>
                      <p className="font-bold text-xs" style={{ color: a.color }}>{a.type} — {a.condition}</p>
                      <p className="text-xs mt-0.5">{a.action}</p>
                    </div>
                  ))}
                </div>
              </Card>
            </Section>

            <Section title="Níveis de Acesso">
              <Card icon="👥" title="Perfis de Usuário">
                <div className="space-y-3">
                  {[
                    { role: "ADMIN", color: "#f59e0b", desc: "Acesso total. Visualiza todas as estações, gerencia usuários e cria contas de qualquer nível." },
                    { role: "USER", color: "#3b82f6", desc: "Visualiza suas próprias estações e as dos visitantes vinculados a ele. Pode criar contas de VISITOR." },
                    { role: "VISITOR", color: "#10b981", desc: "Acesso somente leitura. Visualiza as estações do USER ao qual está vinculado." },
                  ].map((r) => (
                    <div key={r.role}>
                      <Badge color={r.color}>{r.role}</Badge>
                      <span>{r.desc}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </Section>
          </div>
        )}

        {/* ======================== DOCUMENTAÇÃO TÉCNICA ======================== */}
        {activeSection === "tecnica" && (
          <div className="animate-slide-in">
            <Section title="Arquitetura">
              <Card icon="🏗️" title="Visão Geral do Sistema">
                <p>O sistema segue o padrão de aplicação web full-stack com Next.js App Router:</p>
                <CodeBlock>{`[Open-Meteo API] ──► [Next.js API Routes] ──► [MongoDB Atlas]
                                          │
                                          ▼
                                 [Dashboard (React)]
                                 ├── Server Components (fetch de dados)
                                 └── Client Components (tabs, charts, interações)`}</CodeBlock>
              </Card>

              <Card icon="⚙️" title="Stack Tecnológico">
                <div className="space-y-2">
                  {[
                    { cat: "Framework", items: ["Next.js 16 (App Router)", "React 19", "TypeScript 5"] },
                    { cat: "Banco de Dados", items: ["MongoDB Atlas (cloud)", "Prisma ORM 6"] },
                    { cat: "Autenticação", items: ["NextAuth 4", "bcrypt (hash de senha)", "JWT (sessão)"] },
                    { cat: "API Meteorológica", items: ["Open-Meteo (gratuita, sem API key)", "Geocoding API (Open-Meteo)"] },
                    { cat: "Frontend", items: ["Tailwind CSS 4", "Recharts (gráficos)", "date-fns (datas)"] },
                    { cat: "Fontes", items: ["Barlow Condensed (display)", "Barlow (corpo)", "Geist Mono (dados)"] },
                    { cat: "Notificações", items: ["Nodemailer (e-mail OTP)", "Twilio (SMS — configurado)"] },
                  ].map((s) => (
                    <div key={s.cat} className="flex gap-2">
                      <span className="font-bold min-w-36 flex-shrink-0" style={{ color: "#f59e0b" }}>{s.cat}:</span>
                      <span>{s.items.join(" · ")}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </Section>

            <Section title="Banco de Dados">
              <Card icon="🗄️" title="Modelos (Prisma / MongoDB)">
                <div className="space-y-4">
                  {[
                    {
                      model: "User",
                      fields: [
                        "id: ObjectId",
                        "email: String (único)",
                        "password: String (bcrypt)",
                        "role: ADMIN | USER | VISITOR",
                        "isEmailVerified: Boolean",
                        "verificationCode: String? (OTP temporário)",
                        "parentId: ObjectId? (hierarquia)",
                      ],
                    },
                    {
                      model: "Device (Estação)",
                      fields: [
                        "id: ObjectId",
                        "name: String",
                        "protocol: WIFI | ZIGBEE | BLUETOOTH",
                        "status: Boolean (online/offline)",
                        "ownerId: ObjectId",
                        "city: String (cidade monitorada)",
                        "latitude: Float? (coordenada)",
                        "longitude: Float? (coordenada)",
                      ],
                    },
                    {
                      model: "SensorReading (Leitura)",
                      fields: [
                        "id: ObjectId",
                        "deviceId: ObjectId",
                        "temperature: Float (°C)",
                        "humidity: Float (%)",
                        "rainfall: Float (mm)",
                        "windSpeed: Float? (km/h)",
                        "timestamp: DateTime",
                      ],
                    },
                    {
                      model: "Alert",
                      fields: [
                        "id: ObjectId",
                        "type: HIGH_TEMPERATURE | LOW_HUMIDITY | RAIN_FORECAST | HEAVY_RAIN",
                        "message: String",
                        "value: Float (valor que disparou)",
                        "threshold: Float (limiar configurado)",
                        "deviceId: ObjectId",
                        "resolved: Boolean",
                        "createdAt: DateTime",
                      ],
                    },
                    {
                      model: "Log (Auditoria)",
                      fields: [
                        "id: ObjectId",
                        "action: String (descrição da ação)",
                        "timestamp: DateTime",
                        "deviceId: ObjectId? (opcional)",
                        "userId: ObjectId",
                      ],
                    },
                  ].map((m) => (
                    <div key={m.model}>
                      <p className="font-mono font-bold text-xs mb-1.5" style={{ color: "#f59e0b" }}>
                        model {m.model}
                      </p>
                      <div className="pl-3 border-l space-y-0.5" style={{ borderColor: "#1e3050" }}>
                        {m.fields.map((f) => (
                          <p key={f} className="font-mono text-xs" style={{ color: "#64748b" }}>
                            {f}
                          </p>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </Section>

            <Section title="API Routes">
              <Card icon="🔌" title="Endpoints Disponíveis">
                <div className="space-y-3">
                  {[
                    { method: "GET", path: "/api/weather", color: "#10b981", desc: "Busca dados climáticos da Open-Meteo.", params: "?city=São Paulo  ou  ?lat=-23.5&lon=-46.6" },
                    { method: "GET", path: "/api/weather/sync", color: "#10b981", desc: "Salva uma SensorReading para cada estação ativa no banco.", params: "Sem parâmetros" },
                    { method: "POST", path: "/api/devices", color: "#3b82f6", desc: "Cadastra uma nova estação. Geocodifica a cidade automaticamente.", params: "body: { name, protocol, city }" },
                    { method: "PATCH", path: "/api/devices/[id]/toggle", color: "#f59e0b", desc: "Alterna o status online/offline da estação e registra um Log.", params: "Sem body" },
                    { method: "POST", path: "/api/users", color: "#3b82f6", desc: "Cria usuário e envia código OTP por e-mail.", params: "body: { email, password, role }" },
                    { method: "POST", path: "/api/users/verify", color: "#3b82f6", desc: "Verifica o código OTP e ativa a conta.", params: "body: { userId, code }" },
                    { method: "GET", path: "/api/setup", color: "#10b981", desc: "Cria o usuário admin inicial (admin@iot.com / admin123).", params: "Sem parâmetros" },
                    { method: "GET/POST", path: "/api/auth/[...nextauth]", color: "#8b5cf6", desc: "Handler do NextAuth para login/logout/sessão.", params: "Gerenciado pelo NextAuth" },
                  ].map((e) => (
                    <div key={e.path} className="rounded-lg p-3" style={{ background: "#0f1c2e", border: "1px solid #1e3050" }}>
                      <div className="flex items-center gap-2 mb-1">
                        <Badge color={e.color}>{e.method}</Badge>
                        <code className="text-xs font-mono" style={{ color: "#e2e8f0" }}>{e.path}</code>
                      </div>
                      <p className="text-xs">{e.desc}</p>
                      <p className="text-xs mt-1 font-mono" style={{ color: "#4a6080" }}>{e.params}</p>
                    </div>
                  ))}
                </div>
              </Card>
            </Section>

            <Section title="Integração Open-Meteo">
              <Card icon="🌐" title="Como funciona a coleta de dados">
                <p>O sistema usa duas APIs da Open-Meteo, ambas gratuitas e sem necessidade de chave:</p>
                <div className="space-y-3 mt-3">
                  <div>
                    <p className="font-bold text-xs mb-1" style={{ color: "#f59e0b" }}>1. Geocodificação (cidade → coordenadas)</p>
                    <CodeBlock>{`GET https://geocoding-api.open-meteo.com/v1/search
  ?name=São Paulo&count=1&language=pt&format=json

Retorna: { latitude: -23.5505, longitude: -46.6333, ... }`}</CodeBlock>
                  </div>
                  <div>
                    <p className="font-bold text-xs mb-1" style={{ color: "#f59e0b" }}>2. Dados meteorológicos (coordenadas → clima)</p>
                    <CodeBlock>{`GET https://api.open-meteo.com/v1/forecast
  ?latitude=-23.55&longitude=-46.63
  &current=temperature_2m,relative_humidity_2m,
           precipitation,wind_speed_10m,weather_code
  &hourly=temperature_2m,relative_humidity_2m,
          precipitation_probability
  &daily=temperature_2m_max,temperature_2m_min,
         precipitation_sum,precipitation_probability_max,
         weather_code
  &timezone=America/Sao_Paulo
  &forecast_days=7&past_days=1`}</CodeBlock>
                  </div>
                </div>
                <p className="mt-3">
                  Os dados históricos (gráficos de 24h) vêm do campo <Code>hourly</Code> com <Code>past_days=1</Code>.
                  A previsão de 7 dias vem do campo <Code>daily</Code>.
                </p>
              </Card>

              <Card icon="💾" title="Sincronização e Persistência">
                <p>
                  A rota <Code>GET /api/weather/sync</Code> simula o papel do dispositivo IoT físico (ESP-32):
                </p>
                <ol className="list-decimal list-inside mt-2 space-y-1">
                  <li>Busca todas as estações com <Code>status: true</Code> no banco</li>
                  <li>Para cada estação, consulta a Open-Meteo com suas coordenadas</li>
                  <li>Salva um registro <Code>SensorReading</Code> com temperatura, umidade, chuva e vento</li>
                  <li>As coordenadas são salvas na primeira geocodificação e reutilizadas nas seguintes</li>
                </ol>
                <p className="mt-3" style={{ color: "#f59e0b" }}>
                  ⚡ Em produção com hardware real: o ESP-32 enviaria um POST para este endpoint com os dados do sensor físico, substituindo a chamada à Open-Meteo.
                </p>
              </Card>
            </Section>

            <Section title="Autenticação e Segurança">
              <Card icon="🔒" title="Fluxo de Autenticação">
                <ol className="list-decimal list-inside space-y-2">
                  <li>Usuário envia e-mail e senha para <Code>/api/auth/signin</Code></li>
                  <li>NextAuth valida com bcrypt contra o hash salvo no banco</li>
                  <li>Se válido, gera um JWT com <Code>id</Code>, <Code>email</Code> e <Code>role</Code></li>
                  <li>O JWT é armazenado em cookie seguro (HttpOnly)</li>
                  <li>Server components usam <Code>getServerSession()</Code> para ler a sessão</li>
                  <li>API routes também verificam a sessão antes de executar</li>
                </ol>
              </Card>

              <Card icon="📧" title="Verificação de E-mail (OTP)">
                <ol className="list-decimal list-inside space-y-1">
                  <li>Admin cria usuário via <Code>POST /api/users</Code></li>
                  <li>Sistema gera código OTP de 6 dígitos e salva no banco</li>
                  <li>Nodemailer envia o código por e-mail via Gmail SMTP</li>
                  <li>Usuário informa o código — <Code>POST /api/users/verify</Code> valida e ativa a conta</li>
                  <li><Code>isEmailVerified</Code> muda para <Code>true</Code> e o código é apagado</li>
                </ol>
              </Card>
            </Section>

            <Section title="Estrutura de Arquivos">
              <Card icon="📁" title="Organização do Projeto">
                <CodeBlock>{`C:\\dev\\PI 5\\IoT\\
├── prisma/
│   └── schema.prisma          # Modelos do banco de dados
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Layout raiz + fontes
│   │   ├── globals.css         # Tema visual (CSS vars)
│   │   ├── page.tsx            # Landing page
│   │   ├── login/page.tsx      # Tela de login
│   │   ├── dashboard/
│   │   │   ├── layout.tsx      # Sidebar + auth guard
│   │   │   ├── page.tsx        # Server component (busca dados)
│   │   │   ├── DashboardClient.tsx  # Client component (tabs + weather)
│   │   │   ├── WeatherCard.tsx      # Card de métrica
│   │   │   ├── WeatherChart.tsx     # Gráficos (recharts)
│   │   │   ├── ForecastStrip.tsx    # Previsão 7 dias
│   │   │   ├── AlertBanner.tsx      # Banners de alerta
│   │   │   ├── StationsList.tsx     # Lista de estações
│   │   │   ├── NewDeviceModal.tsx   # Modal de cadastro
│   │   │   ├── AddDeviceButton.tsx  # Botão trigger do modal
│   │   │   ├── DeviceCard.tsx       # Card legado
│   │   │   ├── users/page.tsx       # Gestão de usuários
│   │   │   └── docs/page.tsx        # Esta página
│   │   └── api/
│   │       ├── auth/[...nextauth]/route.ts
│   │       ├── weather/route.ts      # Dados Open-Meteo
│   │       ├── weather/sync/route.ts # Sincronização
│   │       ├── devices/route.ts      # CRUD de estações
│   │       ├── devices/[id]/toggle/route.ts
│   │       ├── users/route.ts
│   │       ├── users/verify/route.ts
│   │       └── setup/route.ts
│   └── lib/
│       ├── auth.ts             # Config NextAuth
│       ├── prisma.ts           # Singleton Prisma Client
│       ├── weather.ts          # Cliente Open-Meteo
│       └── sms.ts              # Twilio (configurado)
├── .env.local                  # Variáveis de ambiente
├── docker-compose.yml          # MongoDB local (dev)
└── prisma.config.ts            # Config Prisma CLI`}</CodeBlock>
              </Card>
            </Section>

            <Section title="Variáveis de Ambiente">
              <Card icon="🔑" title=".env.local — Configuração">
                <CodeBlock>{`# Banco de dados (MongoDB Atlas)
DATABASE_URL="mongodb+srv://usuario:senha@cluster.mongodb.net/pi5?appName=pi5"

# NextAuth
NEXTAUTH_SECRET="string-aleatoria-segura-minimo-32-chars"
NEXTAUTH_URL="http://localhost:3000"   # Em produção: URL do deploy

# E-mail (Gmail SMTP para envio de OTP)
EMAIL_USER="seu-email@gmail.com"
EMAIL_PASS="xxxx xxxx xxxx xxxx"      # Senha de App do Google

# SMS (opcional - Twilio)
TWILIO_SID="ACxxxxxxxxxxxx"
TWILIO_TOKEN="xxxxxxxxxxxxxxxx"`}</CodeBlock>
                <p className="mt-2 text-xs" style={{ color: "#f59e0b" }}>
                  ⚠️ Nunca commite o .env.local no git. Ele está no .gitignore.
                </p>
              </Card>
            </Section>
          </div>
        )}
      </div>
    </div>
  );
}
