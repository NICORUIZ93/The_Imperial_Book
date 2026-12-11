package co.reparto.conductores.conductor;

import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/conductores")
public class ConductorController {

    private static final Map<Long, Conductor> CONDUCTORES = Map.of(
            1L, new Conductor(1, "Carlos Ruiz", "ABC123"));

    @GetMapping("/{id}")
    public Conductor buscar(@PathVariable Long id) {
        Conductor conductor = CONDUCTORES.get(id);
        if (conductor == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "No existe el conductor " + id);
        }
        return conductor;
    }
}
