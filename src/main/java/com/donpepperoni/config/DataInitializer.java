package com.donpepperoni.config;

import com.donpepperoni.model.Acompanhamento;
import com.donpepperoni.model.Categoria;
import com.donpepperoni.model.Produto;
import com.donpepperoni.model.Menu;
import com.donpepperoni.model.GrupoUsuario;
import com.donpepperoni.model.Usuario;
import com.donpepperoni.repository.AcompanhamentoRepository;
import com.donpepperoni.repository.CategoriaRepository;
import com.donpepperoni.repository.ProdutoRepository;
import com.donpepperoni.repository.MenuRepository;
import com.donpepperoni.repository.GrupoUsuarioRepository;
import com.donpepperoni.repository.UsuarioRepository;
import com.donpepperoni.repository.VendaRepository;
import com.donpepperoni.service.PasswordService;
import com.donpepperoni.service.VendaService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final CategoriaRepository categoriaRepository;
    private final ProdutoRepository produtoRepository;
    private final AcompanhamentoRepository acompanhamentoRepository;
    private final MenuRepository menuRepository;
    private final GrupoUsuarioRepository grupoUsuarioRepository;
    private final UsuarioRepository usuarioRepository;
    private final VendaRepository vendaRepository;
    private final VendaService vendaService;
    private final PasswordService passwordService;
    private final JdbcTemplate jdbcTemplate;

    public DataInitializer(CategoriaRepository categoriaRepository,
                           ProdutoRepository produtoRepository,
                           AcompanhamentoRepository acompanhamentoRepository,
                           MenuRepository menuRepository,
                           GrupoUsuarioRepository grupoUsuarioRepository,
                           UsuarioRepository usuarioRepository,
                           VendaRepository vendaRepository,
                           VendaService vendaService,
                           PasswordService passwordService,
                           JdbcTemplate jdbcTemplate) {
        this.categoriaRepository = categoriaRepository;
        this.produtoRepository = produtoRepository;
        this.acompanhamentoRepository = acompanhamentoRepository;
        this.menuRepository = menuRepository;
        this.grupoUsuarioRepository = grupoUsuarioRepository;
        this.usuarioRepository = usuarioRepository;
        this.vendaRepository = vendaRepository;
        this.vendaService = vendaService;
        this.passwordService = passwordService;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(String... args) {
        if (categoriaRepository.count() == 0) {
            System.out.println(">>> Catálogo vazio. Inicializando categorias e produtos oficiais do Don Pepperoni...");
            carregarCatalogoOficial();
        } else {
            System.out.println(">>> Catálogo oficial verificado (" + produtoRepository.count() + " produtos cadastrados).");
        }

        inicializarMenusEUsuarios();

        // Inicializa dados históricos de vendas caso ainda não tenham sido gerados
        if (vendaRepository.count() <= 1) {
            System.out.println(">>> Inicializando dados históricos de vendas para testes (Hoje, Ontem, Últimos 7 dias, Mês Atual e Anterior)...");
            try {
                int geradas = vendaService.gerarVendasHistoricasTeste();
                System.out.println(">>> " + geradas + " vendas de teste geradas com sucesso!");
            } catch (Exception e) {
                System.out.println(">>> Erro ao gerar vendas de teste na inicialização: " + e.getMessage());
            }
        }
    }

    private void carregarCatalogoOficial() {

        // 1. Acompanhamentos Oficiais
        Acompanhamento acArrozBranco = salvarAcompanhamento("Arroz Branco");
        Acompanhamento acArrozRefogado = salvarAcompanhamento("Arroz Refogado");
        Acompanhamento acFeijaoPreto = salvarAcompanhamento("Feijão Preto");
        Acompanhamento acFeijaoMulato = salvarAcompanhamento("Feijão Mulato");
        Acompanhamento acBatataFrita = salvarAcompanhamento("Batata Frita");
        Acompanhamento acPureBatata = salvarAcompanhamento("Purê de Batata");
        Acompanhamento acPureJerimum = salvarAcompanhamento("Purê de Jerimum");
        Acompanhamento acFarofa = salvarAcompanhamento("Farofa da Casa");
        Acompanhamento acVinagrete = salvarAcompanhamento("Vinagrete");
        Acompanhamento acSalada = salvarAcompanhamento("Salada");
        Acompanhamento acOvoFrito = salvarAcompanhamento("Ovo Frito");

        Acompanhamento acEspaguete = salvarAcompanhamento("Espaguete");
        Acompanhamento acFettuccine = salvarAcompanhamento("Fettuccine");
        Acompanhamento acPenne = salvarAcompanhamento("Penne");
        Acompanhamento acFusilli = salvarAcompanhamento("Fusilli");
        Acompanhamento acMolhoTomate = salvarAcompanhamento("Molho Tomate");
        Acompanhamento acMolhoBranco = salvarAcompanhamento("Molho Branco");
        Acompanhamento acBacon = salvarAcompanhamento("Bacon");
        Acompanhamento acCalabresa = salvarAcompanhamento("Calabresa");
        Acompanhamento acPresunto = salvarAcompanhamento("Presunto");
        Acompanhamento acFrangoDesf = salvarAcompanhamento("Frango Desfiado");
        Acompanhamento acQueijo = salvarAcompanhamento("Queijo Parmesão");
        Acompanhamento acAlho = salvarAcompanhamento("Alho Dourado");

        Acompanhamento acSemCebola = salvarAcompanhamento("Sem cebola");
        Acompanhamento acAoPonto = salvarAcompanhamento("Ao ponto");
        Acompanhamento acBemPassado = salvarAcompanhamento("Bem passado");
        Acompanhamento acViagem = salvarAcompanhamento("Embalar p/ viagem");
        Acompanhamento acParaEntrega = salvarAcompanhamento("Para Entrega");

        Acompanhamento acComGelo = salvarAcompanhamento("Com Gelo");
        Acompanhamento acSemAcucar = salvarAcompanhamento("Sem Açúcar");
        Acompanhamento acAdocado = salvarAcompanhamento("Adoçado");

        // 2. Categorias Oficiais com Acompanhamentos Associados
        Categoria catALaCarte = salvarCategoria("Pratos À La Carte", Arrays.asList(
                acArrozBranco, acBatataFrita, acPureBatata, acFarofa, acVinagrete, acSemCebola, acViagem, acParaEntrega
        ));

        Categoria catProteinas = salvarCategoria("Proteínas & Executivos", Arrays.asList(
                acArrozBranco, acArrozRefogado, acFeijaoPreto, acFeijaoMulato,
                acBatataFrita, acPureBatata, acPureJerimum, acFarofa, acVinagrete, acSalada, acOvoFrito, acSemCebola, acViagem, acParaEntrega
        ));

        Categoria catMassas = salvarCategoria("Monte sua Massa", Arrays.asList(
                acEspaguete, acFettuccine, acPenne, acFusilli, acMolhoTomate,
                acMolhoBranco, acBacon, acCalabresa, acPresunto, acFrangoDesf, acQueijo, acAlho, acViagem, acParaEntrega
        ));

        Categoria catSaladas = salvarCategoria("Saladas", Arrays.asList(
                acVinagrete, acSalada, acSemCebola, acViagem
        ));

        Categoria catPorcoes = salvarCategoria("Porções & Adicionais", Arrays.asList(
                acFarofa, acVinagrete, acViagem
        ));

        Categoria catSucos = salvarCategoria("Sucos", Arrays.asList(
                acComGelo, acSemAcucar, acAdocado, acViagem
        ));

        List<Produto> produtos = new ArrayList<>();

        // --- PRATOS À LA CARTE ---
        produtos.add(criarProduto("Parmegiana de Camarão", "32.00", catALaCarte));
        produtos.add(criarProduto("Parmegiana de Carne", "28.00", catALaCarte));
        produtos.add(criarProduto("Parmegiana de Frango", "24.00", catALaCarte));
        produtos.add(criarProduto("Strogonoff de Carne", "26.00", catALaCarte));
        produtos.add(criarProduto("Strogonoff de Frango", "22.00", catALaCarte));
        produtos.add(criarProduto("Lasanha da Casa", "22.00", catALaCarte));
        produtos.add(criarProduto("Macarronada Bolonhesa", "22.00", catALaCarte));
        produtos.add(criarProduto("Arrumadinho de Charque", "30.00", catALaCarte));
        produtos.add(criarProduto("Arrumadinho Carne de Sol", "26.00", catALaCarte));
        produtos.add(criarProduto("Pirão (Chambaril ou Costela)", "24.00", catALaCarte));

        // --- ESCOLHA A PROTEÍNA (EXECULTIVOS COM ATÉ 3 ACOMPANHAMENTOS) ---
        produtos.add(criarProduto("Camarão ao Alho e Óleo", "30.00", catProteinas));
        produtos.add(criarProduto("Carne à Milanesa", "28.00", catProteinas));
        produtos.add(criarProduto("Bife Acebolado", "28.00", catProteinas));
        produtos.add(criarProduto("Peixe à Milanesa", "26.00", catProteinas));
        produtos.add(criarProduto("Carne de Sol Acebolada", "26.00", catProteinas));
        produtos.add(criarProduto("Frango à Milanesa", "24.00", catProteinas));
        produtos.add(criarProduto("Frango Grelhado", "23.00", catProteinas));
        produtos.add(criarProduto("Guisado Tradicional", "23.00", catProteinas));
        produtos.add(criarProduto("Fígado Acebolado", "22.00", catProteinas));
        produtos.add(criarProduto("Galinha, Chambaril ou Costela (Do Dia)", "25.00", catProteinas));

        // --- SALADAS ---
        produtos.add(criarProduto("Salada com Camarão à Milanesa", "28.00", catSaladas));
        produtos.add(criarProduto("Salada com Peixe à Milanesa", "24.00", catSaladas));
        produtos.add(criarProduto("Salada com Frango à Milanesa", "22.00", catSaladas));
        produtos.add(criarProduto("Salada com Frango Grelhado", "20.00", catSaladas));

        // --- MONTE SUA MASSA ---
        produtos.add(criarProduto("Monte sua Massa - Com Camarão", "28.00", catMassas));
        produtos.add(criarProduto("Monte sua Massa - Tradicional", "22.00", catMassas));

        // --- PORÇÕES E ADICIONAIS ---
        produtos.add(criarProduto("Porção de Batata Frita", "12.00", catPorcoes));
        produtos.add(criarProduto("Adicional de Carne", "12.00", catPorcoes));
        produtos.add(criarProduto("Adicional de Frango", "10.00", catPorcoes));
        produtos.add(criarProduto("Adicional Padrão (Acomp.)", "6.00", catPorcoes));

        // --- SUCOS ---
        produtos.add(criarProduto("Suco da Fruta (Laranja ou Limão)", "8.00", catSucos));
        produtos.add(criarProduto("Suco da Polpa com Leite", "8.00", catSucos));
        produtos.add(criarProduto("Suco da Polpa (Água)", "6.00", catSucos));

        produtoRepository.saveAll(produtos);
        System.out.println(">>> Cardápio oficial e acompanhamentos carregados com sucesso (" + produtos.size() + " produtos cadastrados)!");
    }

    private void inicializarMenusEUsuarios() {
        System.out.println(">>> Verificando menus, grupos e usuários do sistema...");

        // 1. Menus Oficiais do Don Pepperoni
        Menu mPdv = obterOuCriarMenu("PDV", "Balcão / PDV", "🛒", "pdv", 1);
        Menu mPedidos = obterOuCriarMenu("PEDIDOS", "Pedidos Realizados", "📋", "orders", 2);
        Menu mCategorias = obterOuCriarMenu("CATEGORIAS", "Categorias & Acomp.", "📁", "categories", 3);
        Menu mProdutos = obterOuCriarMenu("PRODUTOS", "Produtos do Cardápio", "📦", "products", 4);
        Menu mUsuarios = obterOuCriarMenu("USUARIOS", "Usuários & Permissões", "👥", "users", 5);

        // 2. Grupos de Usuários
        GrupoUsuario gAdmin = grupoUsuarioRepository.findByNomeIgnoreCase("ADMINISTRADOR").orElseGet(() -> {
            GrupoUsuario g = new GrupoUsuario("ADMINISTRADOR", "Acesso irrestrito a todos os menus e configurações");
            g.setMenus(new ArrayList<>(Arrays.asList(mPdv, mPedidos, mCategorias, mProdutos, mUsuarios)));
            return grupoUsuarioRepository.save(g);
        });

        // Garante que o Admin possua todos os menus se novos forem cadastrados
        if (gAdmin.getMenus() == null || gAdmin.getMenus().size() < 5) {
            gAdmin.setMenus(new ArrayList<>(Arrays.asList(mPdv, mPedidos, mCategorias, mProdutos, mUsuarios)));
            grupoUsuarioRepository.save(gAdmin);
        }

        GrupoUsuario gCaixa = grupoUsuarioRepository.findByNomeIgnoreCase("OPERADOR DE CAIXA").orElseGet(() -> {
            GrupoUsuario g = new GrupoUsuario("OPERADOR DE CAIXA", "Acesso exclusivo ao Balcão de Vendas (PDV) e Pedidos Realizados");
            g.setMenus(new ArrayList<>(Arrays.asList(mPdv, mPedidos)));
            return grupoUsuarioRepository.save(g);
        });

        GrupoUsuario gCozinha = grupoUsuarioRepository.findByNomeIgnoreCase("COZINHA").orElseGet(() -> {
            GrupoUsuario g = new GrupoUsuario("COZINHA", "Acesso exclusivo à visualização dos pedidos na cozinha");
            g.setMenus(new ArrayList<>(Arrays.asList(mPedidos)));
            return grupoUsuarioRepository.save(g);
        });

        // Garante que o grupo Cozinha possua o menu Pedidos Realizados
        if (gCozinha.getMenus() == null || gCozinha.getMenus().isEmpty()) {
            gCozinha.setMenus(new ArrayList<>(Arrays.asList(mPedidos)));
            grupoUsuarioRepository.save(gCozinha);
        }

        GrupoUsuario gAtendente = grupoUsuarioRepository.findByNomeIgnoreCase("ATENDENTE").orElseGet(() -> {
            GrupoUsuario g = new GrupoUsuario("ATENDENTE", "Tira pedidos no salão/balcão (PDV) e acompanha status dos pedidos");
            g.setMenus(new ArrayList<>(Arrays.asList(mPdv, mPedidos)));
            return grupoUsuarioRepository.save(g);
        });

        // Garante que o grupo Atendente possua PDV e Pedidos Realizados
        if (gAtendente.getMenus() == null || gAtendente.getMenus().isEmpty()) {
            gAtendente.setMenus(new ArrayList<>(Arrays.asList(mPdv, mPedidos)));
            grupoUsuarioRepository.save(gAtendente);
        }

        // 3. Usuário Administrador Inicial
        if (usuarioRepository.count() == 0) {
            Usuario admin = new Usuario();
            admin.setNome("Administrador");
            admin.setLogin("admin");
            admin.setSenha(passwordService.hashPassword("admin123"));
            admin.setGrupo(gAdmin);
            admin.setAtivo(true);
            usuarioRepository.save(admin);
            System.out.println(">>> Usuário padrão inicial criado com sucesso: login 'admin' / senha 'admin123' (Grupo: ADMINISTRADOR)");
        }

        // 4. Usuário da Cozinha para testes
        if (usuarioRepository.findByLoginIgnoreCase("cozinha").isEmpty()) {
            Usuario uCozinha = new Usuario();
            uCozinha.setNome("Equipe Cozinha");
            uCozinha.setLogin("cozinha");
            uCozinha.setSenha(passwordService.hashPassword("cozinha123"));
            uCozinha.setGrupo(gCozinha);
            uCozinha.setAtivo(true);
            usuarioRepository.save(uCozinha);
            System.out.println(">>> Usuário padrão da Cozinha criado com sucesso: login 'cozinha' / senha 'cozinha123' (Grupo: COZINHA)");
        }

        // 5. Usuário Atendente para testes
        if (usuarioRepository.findByLoginIgnoreCase("atendente").isEmpty()) {
            Usuario uAtendente = new Usuario();
            uAtendente.setNome("Atendente Salão");
            uAtendente.setLogin("atendente");
            uAtendente.setSenha(passwordService.hashPassword("atendente123"));
            uAtendente.setGrupo(gAtendente);
            uAtendente.setAtivo(true);
            usuarioRepository.save(uAtendente);
            System.out.println(">>> Usuário padrão Atendente criado com sucesso: login 'atendente' / senha 'atendente123' (Grupo: ATENDENTE)");
        }

        // 6. Usuário Caixa para testes
        if (usuarioRepository.findByLoginIgnoreCase("caixa").isEmpty()) {
            Usuario uCaixa = new Usuario();
            uCaixa.setNome("Operador de Caixa");
            uCaixa.setLogin("caixa");
            uCaixa.setSenha(passwordService.hashPassword("caixa123"));
            uCaixa.setGrupo(gCaixa);
            uCaixa.setAtivo(true);
            usuarioRepository.save(uCaixa);
            System.out.println(">>> Usuário padrão Caixa criado com sucesso: login 'caixa' / senha 'caixa123' (Grupo: OPERADOR DE CAIXA)");
        }
    }

    private Menu obterOuCriarMenu(String chave, String nome, String icone, String rota, Integer ordem) {
        return menuRepository.findByChave(chave).orElseGet(() -> {
            Menu m = new Menu(chave, nome, icone, rota, ordem);
            return menuRepository.save(m);
        });
    }

    private Acompanhamento salvarAcompanhamento(String nome) {
        Acompanhamento a = new Acompanhamento();
        a.setNome(nome);
        a.setAtivo(true);
        return acompanhamentoRepository.save(a);
    }

    private Categoria salvarCategoria(String nome, List<Acompanhamento> acompanhamentos) {
        Categoria c = new Categoria();
        c.setNome(nome);
        if (acompanhamentos != null) {
            c.setAcompanhamentos(new ArrayList<>(acompanhamentos));
        }
        return categoriaRepository.save(c);
    }

    private Produto criarProduto(String nome, String preco, Categoria categoria) {
        Produto p = new Produto();
        p.setNome(nome);
        p.setPrecoBase(new BigDecimal(preco));
        p.setCategoria(categoria);
        return p;
    }
}

