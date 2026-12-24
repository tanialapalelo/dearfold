.PHONY: dev check check-code check-flow

dev: ## start the app with live reload
	npm run dev

check: ## everything CI checks, except the secret scan
	$(MAKE) -j2 check-code check-flow

check-code: ## lint, unit tests, types and build
	npm run lint
	npm test
	npm run build

check-flow: ## the whole flow in a real browser, computer and phone size
	npm run e2e
