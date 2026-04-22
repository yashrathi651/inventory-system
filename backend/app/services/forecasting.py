def simple_forecast(history):
    if not history:
        return 0

    # simple average forecast
    return sum(history) // len(history)