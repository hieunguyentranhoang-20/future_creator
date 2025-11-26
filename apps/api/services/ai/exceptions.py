"""Common exception types for AI helpers."""


class LLMUnavailableError(RuntimeError):
    """Raised when no LLM provider is configured or reachable."""


class InvalidAIResponseError(RuntimeError):
    """Raised when a provider returns malformed JSON that we cannot recover from."""
