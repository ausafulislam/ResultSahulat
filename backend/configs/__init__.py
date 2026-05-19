def get_class_config(class_num):
    if class_num == 9:
        import configs.class9_config as config
    elif class_num == 10:
        import configs.class10_config as config
    elif class_num == 11:
        import configs.class11_config as config
    elif class_num == 12:
        import configs.class12_config as config
    else:
        raise ValueError(f"Invalid class number: {class_num}")
    return config
