import * as account from '../account.js';
import { $, toast } from '../lib/dom.js';
import { header, mountHeader } from '../ui/header.js';

export default {
  title: 'Entrar',
  nav: 'perfil',
  html: () => `${header({ title: 'Vuelve a tu rincón', view: 'basilio', lines: 1, max: 110 })}
    <div class="hoja">
      <form class="entrar" novalidate>
        <label class="campo"><span>Correo o nombre de usuario</span><input name="who" autocomplete="username" autocapitalize="off" spellcheck="false" required></label>
        <label class="campo"><span>Contraseña</span><input name="password" type="password" autocomplete="current-password" required></label>
        <p class="campo-aviso" role="alert"></p>
        <p class="acciones"><button class="btn">Entrar</button><a class="btn hueco" href="#/crear-perfil">Crear perfil</a></p>
        <p class="nota">Las cuentas viven en el navegador donde se crearon. Si vienes de otro dispositivo, crea aquí tu perfil y recupera tu copia. Si has olvidado la contraseña no podemos mandarte un correo: no tenemos servidor ni guardamos tu contraseña.</p>
      </form>
    </div>`,
  mount(root, _, ctx) {
    const form = $('form', root);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = $('button', form);
      btn.disabled = true;
      try {
        const me = await account.enter(form.who.value, form.password.value);
        toast(`Hola de nuevo, @${me.username}`);
        ctx.go('#/perfil');
      } catch (err) {
        $('.campo-aviso', form).textContent = err.message;
        btn.disabled = false;
        form.password.select();
      }
    });
    return mountHeader(root);
  },
};
