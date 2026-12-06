import { getContext, setContext } from "svelte";
import { writable, derived, type Readable, type Writable } from "svelte/store";
import { browser } from "$app/environment";
import type { IconName } from "$lib/iconify-icons";

export type Locale = "pt" | "en";
export type StackDomain = "backend" | "fiscal" | "systems";
export type StackCategory = "all" | StackDomain;

const COOKIE_KEY = "gpacheco-locale";
const I18N_CTX_KEY = Symbol("portfolio-i18n");

export interface I18nContext {
	locale: Writable<Locale>;
	copy: Readable<(typeof dictionary)[Locale]>;
	setLocale: (next: Locale, persist?: boolean) => void;
}

export function createI18nContext(initial: Locale): I18nContext {
	const localeStore = writable<Locale>(initial);
	const copyStore = derived(localeStore, ($locale) => dictionary[$locale]);

	function setLocale(next: Locale, persist = true) {
		localeStore.set(next);
		if (browser) {
			document.documentElement.lang = next === "pt" ? "pt-BR" : "en";
			if (persist) {
				try {
					document.cookie = `${COOKIE_KEY}=${next}; path=/; max-age=31536000; SameSite=Lax`;
				} catch {
					// Ignore cookie restrictions
				}
				try {
					const url = new URL(window.location.href);
					if (url.searchParams.has("lang") || next === "en") {
						url.searchParams.set("lang", next);
						window.history.replaceState({}, "", url.toString());
					}
				} catch {
					// Ignore history restrictions
				}
			}
		}
	}

	const ctx: I18nContext = {
		locale: localeStore,
		copy: copyStore,
		setLocale
	};

	setContext(I18N_CTX_KEY, ctx);
	return ctx;
}

export function useI18n(): I18nContext {
	return getContext<I18nContext>(I18N_CTX_KEY);
}

export const dictionary = {
	pt: {
		meta: {
			title: "Guilherme Pacheco — Engenheiro de Computação · Backend & Sistemas Distribuídos",
			description:
				"Portfólio de Guilherme Pacheco: mais de 4 anos resolvendo gargalos de performance, sistemas distribuídos, mensageria e conformidade fiscal em ERPs de produção."
		},
		a11y: {
			skipToContent: "Pular para o conteúdo principal",
			mainNav: "Navegação principal",
			openMenu: "Abrir menu de navegação",
			closeMenu: "Fechar menu de navegação",
			languageGroup: "Idioma",
			switchLang: "Alternar idioma para Inglês",
			externalHint: "abre em nova aba",
			filterStack: "Filtrar ferramentas por área",
			stackCountPrefix: "Exibindo",
			stackCountSuffix: "ferramentas",
			techUsedIn: "Tecnologias usadas em",
			cubeAria: "Cubo mágico branco interativo em 3D — clique para girar uma camada",
			notificationsRegion: "Notificações",
			dismissNotification: "Fechar notificação"
		},
		nav: {
			roleTag: "Backend & Sistemas",
			links: [
				{ id: "work", label: "Projetos" },
				{ id: "about", label: "Trajetória" },
				{ id: "stack", label: "Ferramentas" }
			],
			cta: "Conversar"
		},
		hero: {
			headlineStart: "Engenheiro de Computação focado em ",
			headlineAccent: "backend, performance e sistemas distribuídos.",
			introBody:
				"Há mais de 4 anos transformo gargalos de banco, filas assíncronas e regras fiscais rigorosas em sistemas que não travam na operação do cliente. Hoje atuo em um ERP multiplataforma na Inovação Tecnologia e aplico meus estudos atuais em AWS em laboratórios abertos como o InovaBank.",
			primaryCta: "Ver projetos",
			cvCta: "Currículo (PDF · 83 KB)",
			availability: "Disponível para vagas remotas e projetos backend"
		},
		work: {
			heading: "O que já coloquei em produção",
			intro:
				"Sistemas e refatorações que conduzi em ambientes corporativos reais — do diagnóstico do problema até o código rodando estável para clientes.",
			backToStack: "Voltar às ferramentas",
			labels: {
				challenge: "O cenário",
				architecture: "Como resolvi",
				outcome: "Na prática"
			},
			featured: [
				{
					id: "nfe-performance",
					title: "Importação paralela de notas fiscais (NF-e)",
					org: "Makrosystem · Performance & Banco de Dados",
					provenance: "Sistema proprietário · Produção",
					metricKind: "benchmark" as "benchmark" | "scope",
					metric: "~20s por lote",
					metricContext: "antes levava cerca de 2 horas (5.000 XMLs)",
					challenge:
						"A entrada de notas fiscais fazia leitura de disco, parsing de XML e gravação no banco um arquivo por vez. Lotes maiores chegavam a quase duas horas e deixavam o restante do sistema travado para quem estava operando.",
					architecture:
						"Redesenhei o fluxo em C# / .NET com paralelismo controlado, I/O assíncrono sem bloqueio de threads e revisão das rotinas de escrita em massa e índices no SQL Server.",
					outcome:
						"Um lote de 5.000 XMLs passou a fechar em torno de 20 segundos, sem congelar a tela nem gerar fila de locks no banco.",
					tags: [".NET", "C#", "SQL Server", "Concorrência"]
				},
				{
					id: "makro-conecta",
					title: "Makro Conecta — Ponto Corporativo & Assistente IA",
					org: "Makrosystem · Arquitetura & Evolução",
					provenance: "Produto proprietário · Produção",
					metricKind: "scope" as "benchmark" | "scope",
					metric: "3 devs · Kubernetes",
					metricContext: "CI/CD no GitLab e picos simultâneos",
					challenge:
						"Era preciso colocar de pé uma plataforma de controle de jornada capaz de absorver picos simultâneos nos horários de entrada e saída, além de eliminar o atrito do versionamento em SVN e do deploy manual em Swarm.",
					architecture:
						"Comecei a base sozinho em .NET 10 e Blazor Server e conduzi a evolução ao lado de 3 desenvolvedores — combinando Redis, RabbitMQ e assistente com IA generativa. Para destravar as entregas, propus o GitLab no lugar do SVN para a equipe e, junto à gerência de infraestrutura, implantamos CI/CD e evoluímos o cluster para Kubernetes.",
					outcome:
						"Saiu de iniciativa interna para produto comercial em clientes externos, absorvendo picos de acesso com estabilidade e entregas contínuas.",
					tags: [".NET 10", "Kubernetes", "GitLab CI/CD", "Redis", "RabbitMQ"]
				},
				{
					id: "nfcom-module",
					title: "Módulo de importação de NFCom e integração ao SPED Fiscal",
					org: "Makrosystem · Sistema Contábil & Documentos Fiscais",
					provenance: "Sistema proprietário · Produção",
					metricKind: "scope" as "benchmark" | "scope",
					metric: "NFCom · SPED Fiscal",
					metricContext: "importação contábil e extensão da rotina fiscal",
					challenge:
						"A chegada da NFCom (modelo 62) impedia o fechamento contábil automático sem a entrada segura do novo XML e sem o reflexo correto na rotina de SPED Fiscal já existente no produto.",
					architecture:
						"Implementei do zero o módulo de importação de NFCom em C# / .NET no sistema contábil e estendi a rotina já existente de geração do SPED Fiscal para contemplar os registros específicos da NFCom.",
					outcome:
						"Importação e escrituração da NFCom operando em produção dentro do fechamento mensal, somando-se ao meu histórico em produção com NF-e, NFC-e, NFS-e, CT-e e MDF-e.",
					tags: ["C#", "NFCom", "NF-e · CT-e · MDF-e", "SPED Fiscal"]
				}
			],
			secondaryHeading: "Outros projetos relevantes",
			secondary: [
				{
					id: "plugnotas-migration",
					title: "Migração fiscal de UniNFe para PlugNotas",
					org: "LC Sistemas · Engenharia ERP",
					provenance: "ERP proprietário · Produção",
					metric: "Sem parada",
					summary:
						"Emissores locais travavam frentes de caixa durante instabilidades. Conduzi a troca gradual para a API REST PlugNotas em NF-e, NFC-e, NFS-e, CT-e e MDF-e, com contingência automática e zero interrupção para os clientes.",
					tags: ["C#", "NF-e · CT-e · MDF-e", "PlugNotas", "REST APIs"]
				},
				{
					id: "caecomp-portal",
					title: "Portal institucional, minicursos & extensão no CAECOMP",
					org: "UEMG · Diretoria de Projetos",
					provenance: "Centro Acadêmico · UEMG",
					metric: "No ar · Minicursos",
					summary:
						"Para aproximar alunos da prática real de engenharia, entregamos o portal do curso e conduzo, com os membros, projetos de pesquisa, extensão e minicursos práticos — como as turmas recentes de GitHub e automações com n8n.",
					tags: ["Pesquisa & Extensão", "GitHub", "n8n", "Next.js 16"]
				}
			]
		},
		about: {
			heading: "Trajetória e formação",
			bio: "Meu trabalho começa no diagnóstico do gargalo: uma importação parando a rotina do cliente, um serviço travando sob picos simultâneos ou uma obrigação fiscal que não tolera erro de centavo. Nos últimos 4+ anos resolvi esse tipo de problema em ERPs de produção — e sigo aprofundando arquitetura em nuvem na AWS em laboratórios abertos como o InovaBank.",
			snapshotHeading: "Resumo da trajetória",
			snapshot: [
				{ value: "4+ anos", label: "Backend, ERP e alta disponibilidade" },
				{ value: "6 modelos DFe", label: "NF-e, NFC-e, NFS-e, CT-e, MDF-e e NFCom" },
				{ value: "InovaBank · AWS", label: "Laboratório aberto & estudo em cloud" },
				{ value: "UEMG · SENAI", label: "Eng. da Computação e Técnico concluído" }
			],
			resumeLink: "Baixar currículo completo (PDF · 83 KB)",
			inovaBankLink: "Ver InovaBank (AWS & CQRS) no GitHub",
			experienceHeading: "Experiência",
			experience: [
				{
					id: "exp-inovacao",
					period: "Out 2026 — Atual",
					role: "Desenvolvedor de Software",
					company: "Inovação Tecnologia",
					description:
						"Em um ERP corporativo de grande porte em Minas Gerais, regras comerciais e fiscais precisam permanecer consistentes entre o frente de loja, o aplicativo de campo e o painel web. Atuo evoluindo integrações e fluxos críticos entre desktop (Delphi e C#), Android (Java) e web (React) sem quebrar a operação de quem está na ponta.",
					tags: ["C#", "Delphi", "Java Android", "React"]
				},
				{
					id: "exp-caecomp",
					period: "2025 — Atual",
					role: "Diretor de Projetos",
					company: "CAECOMP · UEMG",
					description:
						"Muita gente atravessa a graduação sem vivenciar fluxo real de engenharia em equipe. Na diretoria de projetos, encurto essa distância entregando o portal do curso e propondo, junto aos membros, projetos de pesquisa, extensão universitária e minicursos práticos — incluindo turmas recentes de GitHub e automações com n8n.",
					tags: ["Pesquisa & Extensão", "GitHub", "n8n", "Next.js 16"]
				},
				{
					id: "exp-makrosystem",
					period: "2025 — Out 2026",
					role: "Desenvolvedor .NET Pleno",
					company: "Makrosystem",
					description:
						"Ataquei gargalos que travavam a operação e as entregas do time: cortei lotes fiscais de ~2h para ~20s, estruturamos o Makro Conecta em .NET 10 com 3 devs para aguentar picos simultâneos, e implementei do zero a importação de NFCom integrada à rotina existente de SPED Fiscal. Na engenharia, substituí o atrito do SVN propondo o GitLab na equipe e, junto à gerência de infra, implantamos CI/CD e evoluímos de Docker Swarm para Kubernetes.",
					tags: [".NET 10", "Kubernetes", "GitLab CI/CD", "SQL Server"]
				},
				{
					id: "exp-lc-sistemas",
					period: "2022 — 2025",
					role: "Desenvolvedor Backend & ERP",
					company: "LC Sistemas",
					description:
						"Emissores fiscais locais derrubavam o faturamento de lojas quando o ambiente travava. Conduzi a migração gradual de NF-e, NFC-e, NFS-e, CT-e e MDF-e para APIs REST com contingência automática sem parar clientes, e escrevi utilitários CLI em Rust que agilizaram diagnósticos internos lentos em SQL Server.",
					tags: ["C#", "DFe (NF-e a MDF-e)", "Rust", "SQL Server"]
				}
			],
			educationHeading: "Formação",
			education: [
				{
					period: "Em andamento",
					degree: "Bacharelado em Engenharia da Computação",
					institution: "Universidade do Estado de Minas Gerais (UEMG)",
					description:
						"Base formal que sustenta decisões de produção — entender planos de execução, contenção de concorrência e consistência eventual em sistemas distribuídos."
				},
				{
					period: "Concluído · 2021 — 2023",
					degree: "Técnico em Eletroeletrônica",
					institution: "SENAI CFP Anielo Greco",
					description:
						"Formação concluída que consolidou disciplina de depuração de baixo nível entre hardware, automação industrial e C/C++ — rigor levado diretamente para latência e confiabilidade no backend."
				}
			]
		},
		stack: {
			heading: "Ferramentas do dia a dia",
			intro:
				"Agrupadas por domínio real de uso em produção. Filtre por área ou clique no link de cada ferramenta para ir direto ao projeto correspondente.",
			usedInPrefix: "Usado em:",
			categories: [
				{ id: "all" as StackCategory, label: "Todas (12)" },
				{ id: "backend" as StackCategory, label: "Backend & Dados (6)" },
				{ id: "fiscal" as StackCategory, label: "Fiscal & ERP (3)" },
				{ id: "systems" as StackCategory, label: "Sistemas, Infra & Web (3)" }
			],
			domainHeadings: {
				backend: "Backend & Dados",
				fiscal: "Fiscal & ERP",
				systems: "Sistemas, Infra & Web"
			},
			items: [
				{
					id: "tool-dotnet",
					name: ".NET 10 / ASP.NET Core",
					category: "backend" as StackDomain,
					role: "Core Backend",
					icon: "dotnet" as IconName,
					summary: "APIs web, I/O assíncrono e evolução de bases em .NET 8 e 4.8.",
					usedIn: "Makro Conecta",
					target: "#makro-conecta"
				},
				{
					id: "tool-csharp",
					name: "C#",
					category: "backend" as StackDomain,
					role: "Linguagem Principal",
					icon: "csharp" as IconName,
					summary: "Modelagem de domínio, concorrência controlada e sistemas desktop e servidor.",
					usedIn: "Importação NF-e",
					target: "#nfe-performance"
				},
				{
					id: "tool-sqlserver",
					name: "SQL Server (T-SQL)",
					category: "backend" as StackDomain,
					role: "Banco Relacional",
					icon: "sqlserver" as IconName,
					summary: "Planos de execução, índices, stored procedures e gravação em lote.",
					usedIn: "Importação NF-e",
					target: "#nfe-performance"
				},
				{
					id: "tool-redis",
					name: "Redis",
					category: "backend" as StackDomain,
					role: "Cache & Rate Limit",
					icon: "redis" as IconName,
					summary: "Estado compartilhado de baixa latência, idempotência e proteção contra picos.",
					usedIn: "Makro Conecta",
					target: "#makro-conecta"
				},
				{
					id: "tool-rabbitmq",
					name: "RabbitMQ",
					category: "backend" as StackDomain,
					role: "Mensageria",
					icon: "rabbitmq" as IconName,
					summary: "Filas de eventos para desacoplar cargas pesadas e workers.",
					usedIn: "Makro Conecta",
					target: "#makro-conecta"
				},
				{
					id: "tool-postgres",
					name: "PostgreSQL & Supabase",
					category: "backend" as StackDomain,
					role: "Dados & Serverless",
					icon: "postgresql" as IconName,
					summary: "Modelagem relacional, consistência ACID e políticas de acesso.",
					usedIn: "Portal CAECOMP",
					target: "#caecomp-portal"
				},
				{
					id: "tool-nfe",
					name: "NF-e, NFC-e, NFS-e, CT-e & MDF-e",
					category: "fiscal" as StackDomain,
					role: "Documentos Fiscais",
					icon: "nfe" as IconName,
					summary: "Emissão, importação XML, contingência e validação tributária em produção.",
					usedIn: "Importação NF-e",
					target: "#nfe-performance"
				},
				{
					id: "tool-nfcom",
					name: "NFCom & SPED Fiscal",
					category: "fiscal" as StackDomain,
					role: "Contábil & XML",
					icon: "nfcom" as IconName,
					summary: "Módulo completo de importação de NFCom integrado à rotina de SPED Fiscal.",
					usedIn: "Módulo NFCom",
					target: "#nfcom-module"
				},
				{
					id: "tool-plugnotas",
					name: "APIs Fiscais & ERP Multi-stack",
					category: "fiscal" as StackDomain,
					role: "PlugNotas · Delphi · Java",
					icon: "plugnotas" as IconName,
					summary: "Consistência de regras fiscais entre APIs PlugNotas, Delphi desktop e Java Android.",
					usedIn: "Inovação Tecnologia",
					target: "#exp-inovacao"
				},
				{
					id: "tool-rust",
					name: "Rust",
					category: "systems" as StackDomain,
					role: "Sistemas & CLI",
					icon: "rust" as IconName,
					summary: "Utilitários internos rápidos em CLI com controle fino de memória.",
					usedIn: "LC Sistemas",
					target: "#exp-lc-sistemas"
				},
				{
					id: "tool-docker",
					name: "Kubernetes, Docker & GitLab CI",
					category: "systems" as StackDomain,
					role: "Infra · Estudo: AWS",
					icon: "docker" as IconName,
					summary: "Migração de Swarm para Kubernetes e CI/CD em GitLab; estudando AWS em projetos pessoais (InovaBank).",
					usedIn: "Makro Conecta",
					target: "#makro-conecta"
				},
				{
					id: "tool-web-ai",
					name: "Blazor, React, Next.js & Automação",
					category: "systems" as StackDomain,
					role: "Web, IA & Minicursos",
					icon: "web-ai" as IconName,
					summary: "Interfaces em Blazor, React e Next.js, assistentes LLM e minicursos de n8n e GitHub.",
					usedIn: "CAECOMP & Inovação",
					target: "#caecomp-portal"
				}
			]
		},
		contact: {
			heading: "Bora conversar?",
			intro:
				"Para vagas remotas, projetos de arquitetura backend ou uma conversa técnica, chame em um dos canais abaixo ou envie uma mensagem direta.",
			slaBadge: "Costumo responder em até 24h",
			timezoneLabel: "Divinópolis, BR",
			emailLabel: "E-mail direto",
			copyBtn: "Copiar",
			copiedBtn: "Copiado!",
			copiedLiveAnnouncement: "Endereço gpachecodiniz@gmail.com copiado para a área de transferência.",
			copyError: "Copie manualmente: gpachecodiniz@gmail.com",
			whatsappSub: "Mensagem rápida",
			whatsappDraftSub: "Enviar rascunho pronto",
			formHeading: "Mande uma mensagem",
			formSub: "Vai direto para o meu e-mail — e o canal do WhatsApp acima já aproveita seu rascunho.",
			clearDraftBtn: "Limpar",
			draftClearedNotice: "Rascunho limpo.",
			undoClearBtn: "Desfazer",
			topicLabel: "Tema (opcional)",
			defaultSubject: "Contato — Engenharia Backend & Sistemas",
			whatsappSubjectPrefix: "Assunto",
			draftTo: "Para",
			draftFrom: "De",
			draftSubject: "Assunto",
			topics: [
				"Vaga Backend / Remoto",
				"Performance & Sistemas Distribuídos",
				"Integração Fiscal (DFe)",
				"Projeto / Conversa técnica"
			],
			fields: {
				name: "Seu nome",
				namePlaceholder: "Ex.: Camila Rocha",
				email: "Seu e-mail",
				emailPlaceholder: "voce@empresa.com",
				subject: "Assunto (opcional)",
				subjectPlaceholder: "Escolha acima ou escreva o assunto",
				message: "Mensagem",
				messagePlaceholder: "Conte um pouco sobre o time, a vaga ou o problema técnico...",
				messageMinHint: "Mínimo de 10 caracteres",
				messageNearLimit: "Próximo do limite de 3.000 caracteres"
			},
			errors: {
				nameRequired: "Informe seu nome (mín. 2 letras).",
				emailInvalid: "Informe um e-mail válido.",
				messageShort: "Escreva ao menos 10 caracteres.",
				serverValidation: "Revise os campos obrigatórios (nome, e-mail válido e mensagem com 10+ caracteres).",
				rateLimited:
					"Muitas tentativas em sequência. Você poderá tentar novamente em instantes ou enviar agora por um canal direto.",
				rateLimitedWaitPrefix: "Novo envio liberado em",
				rateLimitedReady: "Você já pode tentar enviar novamente pelo formulário.",
				draftCopyError: "Não foi possível copiar automaticamente. Use os botões de WhatsApp ou App de E-mail."
			},
			longDraftUriHint:
				"Sua mensagem é longa — para enviar o texto completo sem limite de link, use \"Copiar mensagem\".",
			longDraftClippedNote: "[texto resumido pelo limite do link — copie a mensagem completa na página]",
			submitIdle: "Enviar mensagem",
			submitSending: "Enviando...",
			retryAutoBtn: "Tentar envio automático novamente",
			retryInPrefix: "Tentar novamente em",
			whatsappSendBtn: "Enviar pelo WhatsApp",
			directEmailBtn: "Abrir no app de e-mail",
			successTitle: "Mensagem enviada!",
			successBodyPrefix: "Recebi por aqui e respondo direto em",
			successBodySuffix: "assim que possível.",
			noJsSentBody: "Recebi sua mensagem por aqui e respondo no e-mail informado assim que possível.",
			fixEmailBtn: "Corrigir e-mail e reenviar",
			newMessageBtn: "Nova mensagem",
			confirmTitle: "Envie sua mensagem pronta em 1 clique",
			confirmBody:
				"Não consegui concluir a entrega automática agora, mas seu rascunho continua salvo e pronto para envio imediato:",
			confirmNoDraftTitle: "Envie diretamente por WhatsApp ou e-mail",
			confirmNoDraftBody:
				"Não consegui concluir a entrega automática agora. Escolha um canal direto abaixo para continuar:",
			openMailApp: "Abrir no app de e-mail",
			copyFullMessage: "Copiar mensagem",
			copiedFullMessage: "Mensagem copiada!",
			copiedDraftLiveAnnouncement: "Mensagem formatada copiada para a área de transferência."
		},
		toasts: {
			cvDownloadTitle: "Download do currículo iniciado",
			cvDownloadDescription: "Arquivo guilherme_pacheco_dev_curriculum.pdf (83 KB).",
			emailCopiedTitle: "E-mail copiado",
			emailCopiedDescription: "gpachecodiniz@gmail.com pronto na área de transferência.",
			emailCopyErrorTitle: "Falha ao copiar o e-mail",
			emailCopyErrorDescription: "Copie manualmente: gpachecodiniz@gmail.com",
			draftCopiedTitle: "Mensagem copiada",
			draftCopiedDescription: "Cole no seu aplicativo de e-mail ou conversa preferido.",
			draftCopyErrorTitle: "Não foi possível copiar a mensagem",
			draftCopyErrorDescription: "Use os botões de WhatsApp ou App de E-mail abaixo.",
			draftClearedTitle: "Rascunho limpo",
			draftClearedDescription: "Os campos do formulário foram limpos.",
			messageSentTitle: "Mensagem enviada!",
			messageSentDescription: "Recebi sua mensagem e respondo em breve.",
			validationTitle: "Revise os campos destacados",
			validationDescription: "Confira nome, e-mail válido e mensagem com 10+ caracteres.",
			serverRejectedTitle: "Mensagem não enviada",
			serverRejectedDescription: "O servidor recusou a validação dos campos obrigatórios.",
			rateLimitedTitle: "Limite temporário de envios",
			rateLimitedDescription: "Aguarde alguns segundos ou chame direto por WhatsApp ou e-mail.",
			fallbackTitle: "Envio automático indisponível agora",
			fallbackDescription: "Seu rascunho continua salvo para envio imediato pelos canais diretos."
		},
		footer: {
			colophon: "Feito com SvelteKit & Tailwind CSS.",
			ferrisButtonLabel: "interagir com o mascote Ferris da linguagem Rust",
			ferrisHint: "Oi, Ferris",
			ferrisCelebration: "Ferris aprovou: tudo certo por aqui, sem nenhum data race!",
			ferrisQuotes: [
				"Ferris aprova: utilitários enxutos em Rust e rotinas assíncronas afiadas no .NET 10.",
				"5.000 XMLs em ~20s — nenhum caranguejo ficou travado esperando I/O síncrono.",
				"Borrow checker feliz, filas RabbitMQ fluindo e café passado em Minas Gerais."
			]
		}
	},
	en: {
		meta: {
			title: "Guilherme Pacheco — Computer Engineer · Backend & Distributed Systems",
			description:
				"Portfolio of Guilherme Pacheco: 4+ years turning database bottlenecks, distributed queues, and tax compliance challenges into reliable enterprise backends."
		},
		a11y: {
			skipToContent: "Skip to main content",
			mainNav: "Primary navigation",
			openMenu: "Open navigation menu",
			closeMenu: "Close navigation menu",
			languageGroup: "Language",
			switchLang: "Switch language to Portuguese",
			externalHint: "opens in a new tab",
			filterStack: "Filter tools by domain",
			stackCountPrefix: "Showing",
			stackCountSuffix: "tools",
			techUsedIn: "Technologies used in",
			cubeAria: "Interactive 3D white Rubik's cube — click to twist a slice",
			notificationsRegion: "Notifications",
			dismissNotification: "Dismiss notification"
		},
		nav: {
			roleTag: "Backend & Systems",
			links: [
				{ id: "work", label: "Work" },
				{ id: "about", label: "Experience" },
				{ id: "stack", label: "Tools" }
			],
			cta: "Get in touch"
		},
		hero: {
			headlineStart: "Computer Engineer focused on ",
			headlineAccent: "backend, performance & distributed systems.",
			introBody:
				"4+ years turning slow queries, async queues, and strict Brazilian tax rules into systems that hold steady when load spikes. Today I build across a multi-platform ERP at Inovação Tecnologia while applying ongoing AWS cloud study to open labs like InovaBank.",
			primaryCta: "See my work",
			cvCta: "Résumé (PT-BR PDF · 83 KB)",
			availability: "Open to remote roles and backend engineering projects"
		},
		work: {
			heading: "What I've shipped to production",
			intro:
				"Systems and refactorings carried through real enterprise environments — from tracing the bottleneck to running steadily for customers.",
			backToStack: "Back to tools",
			labels: {
				challenge: "The context",
				architecture: "How I built it",
				outcome: "In practice"
			},
			featured: [
				{
					id: "nfe-performance",
					title: "Parallel electronic invoice (NF-e) ingestion",
					org: "Makrosystem · Performance & SQL Server",
					provenance: "Proprietary · Production",
					metricKind: "benchmark" as "benchmark" | "scope",
					metric: "~20s per batch",
					metricContext: "down from ~2 hours (5,000 XMLs)",
					challenge:
						"The legacy invoice import read disk files, parsed XML, and wrote to the database one document at a time. Large batches ran close to two hours and slowed down everyone else using the system.",
					architecture:
						"Reworked the C# / .NET pipeline around bounded concurrency, non-blocking async I/O, and revised SQL Server bulk persistence and indexes.",
					outcome:
						"Batches of 5,000 XMLs now finish in roughly 20 seconds without freezing screens or causing database lock queues.",
					tags: [".NET", "C#", "SQL Server", "Concurrency"]
				},
				{
					id: "makro-conecta",
					title: "Makro Conecta — Workforce Platform & GenAI",
					org: "Makrosystem · Architecture & Evolution",
					provenance: "Proprietary product · Production",
					metricKind: "scope" as "benchmark" | "scope",
					metric: "3 devs · Kubernetes",
					metricContext: "GitLab CI/CD & concurrent spikes",
					challenge:
						"The company needed a dependable time-tracking platform able to absorb sharp shift-change clock-in spikes while moving our sub-team away from SVN friction and manual Swarm deployments.",
					architecture:
						"Started the foundation solo in .NET 10 and Blazor Server and guided its evolution alongside 3 developers — pairing Redis, RabbitMQ, and an embedded GenAI assistant. To speed up shipping, I introduced GitLab instead of SVN within our team and partnered with infrastructure management to roll out CI/CD and evolve container orchestration from Docker Swarm to Kubernetes.",
					outcome:
						"Grew from an internal initiative into a customer-facing product handling peak traffic smoothly with automated deployments.",
					tags: [".NET 10", "Kubernetes", "GitLab CI/CD", "Redis", "RabbitMQ"]
				},
				{
					id: "nfcom-module",
					title: "NFCom ingestion module & SPED Fiscal integration",
					org: "Makrosystem · Accounting Engine & Tax Schemas",
					provenance: "Proprietary · Production",
					metricKind: "scope" as "benchmark" | "scope",
					metric: "NFCom · SPED Fiscal",
					metricContext: "accounting import & ledger hook",
					challenge:
						"Monthly accounting closing couldn't process Brazil's new NFCom (Model 62) automatically without reliable XML validation or an explicit hook into the product's existing SPED Fiscal export routine.",
					architecture:
						"Built the NFCom import module from scratch in C# / .NET — parsing, tax checks, and accounting persistence — and extended the existing SPED Fiscal generation routine to emit NFCom-specific records.",
					outcome:
						"Production NFCom ingestion and tax reporting running inside monthly closings, building on deep production work across NF-e, NFC-e, NFS-e, CT-e, and MDF-e.",
					tags: ["C#", "NFCom", "NF-e · CT-e · MDF-e", "SPED Fiscal"]
				}
			],
			secondaryHeading: "Other notable work",
			secondary: [
				{
					id: "plugnotas-migration",
					title: "E-invoicing migration from UniNFe to PlugNotas",
					org: "LC Sistemas · ERP Engineering",
					provenance: "Proprietary ERP · Production",
					metric: "Zero outage",
					summary:
						"Local desktop emitters halted point-of-sale checkout whenever environments hiccuped. I phased in the PlugNotas REST API across NF-e, NFC-e, NFS-e, CT-e, and MDF-e with automatic contingency and zero customer downtime.",
					tags: ["C#", "NF-e · CT-e · MDF-e", "PlugNotas", "REST APIs"]
				},
				{
					id: "caecomp-portal",
					title: "CAECOMP portal, workshops & research outreach",
					org: "UEMG · Project Coordination",
					provenance: "Student Center · UEMG",
					metric: "Live · Workshops",
					summary:
						"To bridge classroom theory and team shipping, we launched the department portal and I propose and co-lead research, university extension, and practical workshops such as recent GitHub and n8n cohorts.",
					tags: ["Research & Extension", "GitHub", "n8n", "Next.js 16"]
				}
			]
		},
		about: {
			heading: "Background & education",
			bio: "My engineering starts at the bottleneck: a sluggish import halting client operations, a service buckling under peak concurrency, or tax rules with zero margin for rounding drift. Across 4+ years in production ERPs I've turned those pain points into steady systems — and I'm applying current AWS cloud study to open-source labs like InovaBank.",
			snapshotHeading: "Career snapshot",
			snapshot: [
				{ value: "4+ years", label: "Backend, ERP & high availability" },
				{ value: "6 DFe schemas", label: "NF-e, NFC-e, NFS-e, CT-e, MDF-e & NFCom" },
				{ value: "InovaBank · AWS", label: "Open-source lab & cloud study" },
				{ value: "UEMG · SENAI", label: "B.S. in progress & Diploma completed" }
			],
			resumeLink: "Download full résumé (PT-BR PDF · 83 KB)",
			inovaBankLink: "Inspect InovaBank (AWS & CQRS) on GitHub",
			experienceHeading: "Experience",
			experience: [
				{
					id: "exp-inovacao",
					period: "Oct 2026 — Present",
					role: "Software Developer",
					company: "Inovação Tecnologia",
					description:
						"In a large-scale enterprise ERP in Minas Gerais, business and tax rules must hold consistent across checkout counters, field apps, and web dashboards. I deliver and maintain cross-platform behavior across desktop (Delphi & C#), Android (Java), and web (React) so changes ship without disrupting daily operations.",
					tags: ["C#", "Delphi", "Java Android", "React"]
				},
				{
					id: "exp-caecomp",
					period: "2025 — Present",
					role: "Project Director",
					company: "CAECOMP · UEMG",
					description:
						"Many undergraduates complete coursework without shipping code in a real team or automating workflows. As Project Director I help close that gap — delivering the department portal while proposing and co-leading research, extension projects, and hands-on workshops including recent GitHub and n8n sessions.",
					tags: ["Research & Extension", "GitHub", "n8n", "Next.js 16"]
				},
				{
					id: "exp-makrosystem",
					period: "2025 — Oct 2026",
					role: "Mid-Level .NET Backend Engineer",
					company: "Makrosystem",
					description:
						"Resolved bottlenecks blocking both customers and releases: cut NF-e batch imports from ~2h to ~20s, launched Makro Conecta in .NET 10 alongside 3 developers to withstand shift spikes, and built the accounting NFCom ingestion module wired into the existing SPED Fiscal routine. Internally, I proposed replacing SVN with GitLab and partnered with infrastructure management to roll out CI/CD and evolve from Docker Swarm to Kubernetes.",
					tags: [".NET 10", "Kubernetes", "GitLab CI/CD", "SQL Server"]
				},
				{
					id: "exp-lc-sistemas",
					period: "2022 — 2025",
					role: "Backend & ERP Software Developer",
					company: "LC Sistemas",
					description:
						"Local desktop tax emitters stalled store checkouts whenever local environments failed. I led a zero-downtime migration across NF-e, NFC-e, NFS-e, CT-e, and MDF-e to resilient REST APIs with automatic contingency, and wrote fast Rust CLI tools that eliminated slow manual SQL Server diagnostics.",
					tags: ["C#", "DFe (NF-e to MDF-e)", "Rust", "SQL Server"]
				}
			],
			educationHeading: "Education",
			education: [
				{
					period: "In progress",
					degree: "B.S. in Computer Engineering",
					institution: "Minas Gerais State University (UEMG)",
					description:
						"Formal grounding behind production architecture choices: reading query plans, eliminating lock contention, and keeping distributed workflows consistent under failure."
				},
				{
					period: "Completed · 2021 — 2023",
					degree: "Technical Diploma in Electronics & Automation",
					institution: "SENAI CFP Anielo Greco",
					description:
						"Completed program that built low-level troubleshooting rigor across hardware, industrial control, and embedded C/C++ — discipline I still rely on when tuning backend latency and reliability."
				}
			]
		},
		stack: {
			heading: "Tools I use in production",
			intro:
				"Grouped by real production domain so every skill stays searchable. Filter by area or jump up to the case study where each tool runs.",
			usedInPrefix: "Used in:",
			categories: [
				{ id: "all" as StackCategory, label: "All (12)" },
				{ id: "backend" as StackCategory, label: "Backend & Data (6)" },
				{ id: "fiscal" as StackCategory, label: "Tax & ERP (3)" },
				{ id: "systems" as StackCategory, label: "Systems, Infra & Web (3)" }
			],
			domainHeadings: {
				backend: "Backend & Data",
				fiscal: "Tax & ERP",
				systems: "Systems, Infra & Web"
			},
			items: [
				{
					id: "tool-dotnet",
					name: ".NET 10 / ASP.NET Core",
					category: "backend" as StackDomain,
					role: "Core Backend",
					icon: "dotnet" as IconName,
					summary: "Web APIs, async I/O pipelines, and .NET 8 / 4.8 modernization.",
					usedIn: "Makro Conecta",
					target: "#makro-conecta"
				},
				{
					id: "tool-csharp",
					name: "C#",
					category: "backend" as StackDomain,
					role: "Primary Language",
					icon: "csharp" as IconName,
					summary: "Domain modeling, bounded concurrency, and desktop/server workloads.",
					usedIn: "NF-e Batch Import",
					target: "#nfe-performance"
				},
				{
					id: "tool-sqlserver",
					name: "SQL Server (T-SQL)",
					category: "backend" as StackDomain,
					role: "Relational DB",
					icon: "sqlserver" as IconName,
					summary: "Execution-plan tuning, indexes, stored procedures, and bulk writes.",
					usedIn: "NF-e Batch Import",
					target: "#nfe-performance"
				},
				{
					id: "tool-redis",
					name: "Redis",
					category: "backend" as StackDomain,
					role: "Cache & Rate Limit",
					icon: "redis" as IconName,
					summary: "Low-latency shared state, idempotency, and burst traffic protection.",
					usedIn: "Makro Conecta",
					target: "#makro-conecta"
				},
				{
					id: "tool-rabbitmq",
					name: "RabbitMQ",
					category: "backend" as StackDomain,
					role: "Event Broker",
					icon: "rabbitmq" as IconName,
					summary: "Message queues decoupling traffic spikes and background workers.",
					usedIn: "Makro Conecta",
					target: "#makro-conecta"
				},
				{
					id: "tool-postgres",
					name: "PostgreSQL & Supabase",
					category: "backend" as StackDomain,
					role: "Data & Serverless",
					icon: "postgresql" as IconName,
					summary: "Relational schemas, ACID consistency, and auth flows.",
					usedIn: "CAECOMP Portal",
					target: "#caecomp-portal"
				},
				{
					id: "tool-nfe",
					name: "NF-e, NFC-e, NFS-e, CT-e & MDF-e",
					category: "fiscal" as StackDomain,
					role: "Tax & Freight DFe",
					icon: "nfe" as IconName,
					summary: "Production issuance, XML ingestion, contingency, and fiscal validation.",
					usedIn: "NF-e Batch Import",
					target: "#nfe-performance"
				},
				{
					id: "tool-nfcom",
					name: "NFCom & SPED Fiscal",
					category: "fiscal" as StackDomain,
					role: "Accounting Ingestion",
					icon: "nfcom" as IconName,
					summary: "Built accounting NFCom (Model 62) import integrated into SPED Fiscal.",
					usedIn: "NFCom Module",
					target: "#nfcom-module"
				},
				{
					id: "tool-plugnotas",
					name: "Tax APIs & Multi-stack ERP",
					category: "fiscal" as StackDomain,
					role: "PlugNotas · Delphi · Java",
					icon: "plugnotas" as IconName,
					summary: "Fiscal consistency across PlugNotas REST, Delphi desktop, and Java Android.",
					usedIn: "Inovação Tecnologia",
					target: "#exp-inovacao"
				},
				{
					id: "tool-rust",
					name: "Rust",
					category: "systems" as StackDomain,
					role: "Systems & CLI",
					icon: "rust" as IconName,
					summary: "Memory-safe CLI utilities and fast internal tooling with zero GC pauses.",
					usedIn: "LC Sistemas",
					target: "#exp-lc-sistemas"
				},
				{
					id: "tool-docker",
					name: "Kubernetes, Docker & GitLab CI",
					category: "systems" as StackDomain,
					role: "Infra · Study: AWS",
					icon: "docker" as IconName,
					summary: "Migrated Swarm to Kubernetes with GitLab CI/CD; studying AWS on personal projects (InovaBank).",
					usedIn: "Makro Conecta",
					target: "#makro-conecta"
				},
				{
					id: "tool-web-ai",
					name: "Blazor, React, Next.js & Automation",
					category: "systems" as StackDomain,
					role: "Web, GenAI & Workshops",
					icon: "web-ai" as IconName,
					summary: "Blazor, React & Next.js apps, LLM assistants, plus n8n & GitHub workshops.",
					usedIn: "CAECOMP & Inovação",
					target: "#caecomp-portal"
				}
			]
		},
		contact: {
			heading: "Let's talk",
			intro:
				"For remote backend roles, distributed systems projects, or a technical chat, reach out on any channel below or send a quick message.",
			slaBadge: "Usually reply within 24h",
			timezoneLabel: "Divinópolis, Brazil",
			emailLabel: "Direct email",
			copyBtn: "Copy",
			copiedBtn: "Copied!",
			copiedLiveAnnouncement: "Email address gpachecodiniz@gmail.com copied to clipboard.",
			copyError: "Copy manually: gpachecodiniz@gmail.com",
			whatsappSub: "Quick chat",
			whatsappDraftSub: "Send your draft",
			formHeading: "Send a message",
			formSub: "Goes straight to my inbox — and the WhatsApp channel above carries your draft too.",
			clearDraftBtn: "Clear",
			draftClearedNotice: "Draft cleared.",
			undoClearBtn: "Undo",
			topicLabel: "Topic (optional)",
			defaultSubject: "Contact — Backend & Distributed Systems",
			whatsappSubjectPrefix: "Subject",
			draftTo: "To",
			draftFrom: "From",
			draftSubject: "Subject",
			topics: [
				"Remote Backend Role",
				"Performance & Distributed Systems",
				"Tax & E-Invoicing",
				"Project / Technical Chat"
			],
			fields: {
				name: "Your name",
				namePlaceholder: "e.g. Daniel Carter",
				email: "Your email",
				emailPlaceholder: "you@company.com",
				subject: "Subject (optional)",
				subjectPlaceholder: "Pick a topic above or type a subject",
				message: "Message",
				messagePlaceholder: "Tell me a bit about the team, role, or technical problem...",
				messageMinHint: "Minimum 10 characters",
				messageNearLimit: "Approaching the 3,000-character limit"
			},
			errors: {
				nameRequired: "Enter your name (2+ characters).",
				emailInvalid: "Enter a valid email address.",
				messageShort: "Write at least 10 characters.",
				serverValidation: "Please check the required fields (name, valid email, and 10+ characters).",
				rateLimited:
					"Too many requests in a short window. You can retry shortly or reach out directly below.",
				rateLimitedWaitPrefix: "Form retry unlocked in",
				rateLimitedReady: "You can retry submitting the form now.",
				draftCopyError: "Could not copy automatically. Use the WhatsApp or Email App buttons instead."
			},
			longDraftUriHint:
				"Your message is long — to send the full text without link-length limits, use \"Copy message\".",
			longDraftClippedNote: "[trimmed for link length — copy the full message on the page]",
			submitIdle: "Send message",
			submitSending: "Sending...",
			retryAutoBtn: "Retry automatic send",
			retryInPrefix: "Retry in",
			whatsappSendBtn: "Send on WhatsApp",
			directEmailBtn: "Open email app",
			successTitle: "Message sent!",
			successBodyPrefix: "Got it — I'll reply straight to",
			successBodySuffix: "as soon as I can.",
			noJsSentBody: "Got your message — I'll reply to the email you provided as soon as I can.",
			fixEmailBtn: "Fix email & resend",
			newMessageBtn: "New message",
			confirmTitle: "Send your pre-filled message in one click",
			confirmBody:
				"Automatic delivery couldn't complete right now, so your draft remains saved and ready to send directly:",
			confirmNoDraftTitle: "Reach out directly via WhatsApp or email",
			confirmNoDraftBody:
				"Automatic delivery couldn't complete right now. Choose a direct channel below to continue:",
			openMailApp: "Open email app",
			copyFullMessage: "Copy message",
			copiedFullMessage: "Message copied!",
			copiedDraftLiveAnnouncement: "Formatted message copied to clipboard."
		},
		toasts: {
			cvDownloadTitle: "Résumé download started",
			cvDownloadDescription: "File guilherme_pacheco_dev_curriculum.pdf (83 KB).",
			emailCopiedTitle: "Email copied",
			emailCopiedDescription: "gpachecodiniz@gmail.com is ready on your clipboard.",
			emailCopyErrorTitle: "Could not copy email",
			emailCopyErrorDescription: "Copy manually: gpachecodiniz@gmail.com",
			draftCopiedTitle: "Message copied",
			draftCopiedDescription: "Paste it directly into your preferred email or chat app.",
			draftCopyErrorTitle: "Could not copy message",
			draftCopyErrorDescription: "Use the WhatsApp or Email App buttons below.",
			draftClearedTitle: "Draft cleared",
			draftClearedDescription: "The form fields were cleared.",
			messageSentTitle: "Message sent!",
			messageSentDescription: "I received your message and will reply soon.",
			validationTitle: "Check the highlighted fields",
			validationDescription: "Make sure name, valid email, and a 10+ character message are filled.",
			serverRejectedTitle: "Message not sent",
			serverRejectedDescription: "The server rejected the submission on required-field validation.",
			rateLimitedTitle: "Temporary rate limit reached",
			rateLimitedDescription: "Wait a moment or reach out directly via WhatsApp or email.",
			fallbackTitle: "Automatic delivery unavailable right now",
			fallbackDescription: "Your draft remains saved for one-click delivery via direct channels."
		},
		footer: {
			colophon: "Built with SvelteKit & Tailwind CSS.",
			ferrisButtonLabel: "interact with Ferris the Rust crab mascot",
			ferrisHint: "Hi, Ferris",
			ferrisCelebration: "Ferris approves: all set here with zero data races!",
			ferrisQuotes: [
				"Ferris approves: lean Rust utilities and sharp async pipelines in .NET 10.",
				"5,000 XMLs in ~20s — zero crabs blocked waiting on synchronous I/O.",
				"Borrow checker happy, RabbitMQ queues flowing, and fresh Minas Gerais coffee on the desk."
			]
		}
	}
} as const;
