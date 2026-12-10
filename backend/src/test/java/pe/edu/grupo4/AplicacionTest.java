package pe.edu.grupo4;

import org.junit.jupiter.api.Test;
import org.mockito.MockedStatic;
import org.springframework.boot.SpringApplication;

import static org.mockito.Mockito.mockStatic;

class AplicacionTest {
    @Test
    void delegatesStartupToSpringApplication() {
        String[] args = {"--spring.main.web-application-type=none"};

        try (MockedStatic<SpringApplication> springApplication = mockStatic(SpringApplication.class)) {
            Aplicacion.main(args);

            springApplication.verify(() -> SpringApplication.run(Aplicacion.class, args));
        }
    }
}
