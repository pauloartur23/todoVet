package br.edu.ufersa.todoVet.features.admin;

import br.edu.ufersa.todoVet.features.auth.Email;
import br.edu.ufersa.todoVet.features.auth.Senha;
import br.edu.ufersa.todoVet.features.auth.UsuarioRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Cria o primeiro ADMIN ao subir a aplicação, caso ainda não exista nenhum usuário.
 * Resolve o problema de o /auth/register exigir um ADMIN já existente.
 */
@Component
public class AdminInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminInitializer.class);

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final String email;
    private final String senha;

    public AdminInitializer(UsuarioRepository usuarioRepository,
                            PasswordEncoder passwordEncoder,
                            @Value("${app.admin.email:}") String email,
                            @Value("${app.admin.senha:}") String senha) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.email = email;
        this.senha = senha;
    }

    @Override
    public void run(String... args) {
        if (usuarioRepository.count() > 0) {
            return;
        }
        if (email.isBlank() || senha.isBlank()) {
            log.warn("Nenhum usuário cadastrado e app.admin.email/app.admin.senha não definidos: "
                    + "o admin inicial não foi criado.");
            return;
        }

        Admin admin = new Admin(
                "Administrador",
                new Email(email),
                new Senha(passwordEncoder.encode(senha)),
                "00000000000"
        );
        usuarioRepository.save(admin);
        log.info("Admin inicial criado: {}", email);
    }
}
