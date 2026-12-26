HUGO ?= hugo

.DEFAULT_GOAL := check

.PHONY: serve check

# The example site is the documentation of the theme and shows every element.
serve:
	$(HUGO) server --source exampleSite --disableFastRender

# A warning is an error: a broken link, a deprecated function, a missing layout.
check:
	$(HUGO) --source exampleSite --panicOnWarning --printPathWarnings --renderToMemory
