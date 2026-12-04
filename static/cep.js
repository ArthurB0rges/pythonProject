// Etapa 4 — Consulta pública opcional, compartilhada pelo cadastro e pela edição.
const consultaCep = document.getElementById("consulta-cep");
if (consultaCep) {
    const cep = document.getElementById("cep");
    const buscar = document.getElementById("buscar-cep");
    const usar = document.getElementById("usar-endereco");
    const resultado = document.getElementById("resultado-cep");
    const local = document.getElementById("local");
    let endereco = "";
    let pedido;
    consultaCep.hidden = false;

    function limpar() {
        pedido?.abort();
        pedido = null;
        endereco = "";
        usar.hidden = true;
        resultado.textContent = "";
        buscar.disabled = cep.disabled = false;
    }

    cep.addEventListener("input", limpar);
    cep.form.addEventListener("reset", limpar);
    buscar.addEventListener("click", async function () {
        limpar();
        const valor = cep.value.trim();
        if (!/^[0-9]{5}-?[0-9]{3}$/.test(valor)) {
            resultado.textContent = "Informe um CEP com 8 dígitos, como 01001-000.";
            cep.focus();
            return;
        }
        const requisicao = new AbortController();
        pedido = requisicao;
        const limite = setTimeout(() => requisicao.abort(), 8000);
        buscar.disabled = cep.disabled = true;
        resultado.textContent = "Consultando endereço…";
        try {
            const resposta = await fetch(`https://viacep.com.br/ws/${valor.replace("-", "")}/json/`, {
                signal: requisicao.signal,
            });
            if (!resposta.ok) throw new Error("Falha na consulta");
            const dados = await resposta.json();
            if (pedido !== requisicao) return;
            if (dados?.erro) {
                resultado.textContent = "CEP não encontrado. Confira o CEP ou preencha o local manualmente.";
                return;
            }
            if (!dados || typeof dados.localidade !== "string" || !dados.localidade ||
                typeof dados.uf !== "string" || !/^[A-Z]{2}$/.test(dados.uf) ||
                typeof dados.logradouro !== "string" || typeof dados.bairro !== "string") {
                throw new Error("Resposta inválida");
            }
            endereco = [dados.logradouro, dados.bairro, `${dados.localidade}/${dados.uf}`].filter(Boolean).join(", ");
            resultado.textContent = endereco + " — Fonte: ViaCEP.";
            // O endereço completo continua visível quando excede o limite do campo Local.
            if (endereco.length > local.maxLength) {
                resultado.textContent += " Endereço longo: copie os trechos necessários para o campo Local.";
            } else {
                usar.hidden = false;
            }
        } catch {
            if (pedido === requisicao) {
                resultado.textContent = "Não foi possível consultar o ViaCEP. Tente novamente ou preencha o local manualmente.";
            }
        } finally {
            clearTimeout(limite);
            if (pedido === requisicao) {
                pedido = null;
                buscar.disabled = cep.disabled = false;
            }
        }
    });

    usar.addEventListener("click", function () {
        local.value = endereco;
        local.focus();
    });
}
