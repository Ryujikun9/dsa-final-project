import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.file.Files;
import java.nio.file.Path;

public class Server {
    public static void main(String[] args) throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress(8081), 0);
        Path root = Path.of("public").toAbsolutePath().normalize();

        server.createContext("/", exchange -> {
            String uri = exchange.getRequestURI().getPath();


            if (uri.equals("/")) {
                exchange.getResponseHeaders().set("Location", "/hotlines/");
                exchange.sendResponseHeaders(302, -1);
                exchange.close();
                return;
                }



            if (uri.endsWith("/")) uri += "index.html";
            Path file = root.resolve(uri.substring(1)).normalize();

            if (!file.startsWith(root) || !Files.isRegularFile(file)) {
                byte[] msg = "404 Not Found".getBytes();
                exchange.sendResponseHeaders(404, msg.length);
                exchange.getResponseBody().write(msg);
                exchange.close();
                return;
            }

            String name = file.getFileName().toString();
            String type = "application/octet-stream";
            if (name.endsWith(".html")) type = "text/html; charset=UTF-8";
            else if (name.endsWith(".css")) type = "text/css; charset=UTF-8";
            else if (name.endsWith(".js")) type = "application/javascript; charset=UTF-8";
            else if (name.endsWith(".png")) type = "image/png";
            else if (name.endsWith(".jpg")) type = "image/jpeg";
            else if (name.endsWith(".svg")) type = "image/svg+xml";

            byte[] data = Files.readAllBytes(file);
            exchange.getResponseHeaders().set("Content-Type", type);
            exchange.sendResponseHeaders(200, data.length);
            exchange.getResponseBody().write(data);
            exchange.close();
        });

        server.start();
        System.out.println("Running at http://localhost:8081");
    }
}