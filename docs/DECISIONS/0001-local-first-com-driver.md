# 0001 · Dados do usuário só no navegador, atrás de um driver

**Contexto.** O THOTH é um laboratório pessoal: favoritos, histórico, referências, trechos, conjuntos de tokens e preferências. Não há cadastro nem servidor de dados.

**Decisão.** Tudo fica no navegador (IndexedDB, com localStorage e memória como reserva). A interface só chama funções de repositório (`toggleFavorite`, `createReference`…); as stores falam com um `PersistenceDriver`. Cada store tem `version` e `migrate`, e a cópia de segurança em JSON guarda a versão de cada store.

**Consequências.**

- Trocar por um servidor é implementar outro driver, sem mexer na interface ([ARCHITECTURE](../ARCHITECTURE.md#backend-futuro)).
- Não há sincronização entre dispositivos: a cópia de segurança é o caminho, então ela precisa ser confiável (validada, versionada e gravada antes de confirmar).
- Escritas que chegam antes da carga, ou durante a sincronização entre abas, são reaplicadas sobre o valor salvo, nunca no lugar dele.
