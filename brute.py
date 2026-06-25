from selenium import webdriver
from selenium.webdriver.common.by import By
import itertools
import string

# ⚙️ Options Chrome optimisées (headless = plus rapide)
options = webdriver.ChromeOptions()
options.add_argument("--headless")
options.add_argument("--disable-gpu")
options.add_argument("--no-sandbox")
options.add_argument("--disable-dev-shm-usage")

driver = webdriver.Chrome(options=options)
driver.get("file:///D:/Projets web/Brute Force/index.html")  # adapte le chemin

letters = string.ascii_lowercase
digits = "23456789"

# Vérifie que les lettres ne sont pas consécutives
def no_consecutive_letters(seq):
    for i in range(len(seq) - 1):
        if abs(ord(seq[i+1]) - ord(seq[i])) == 1:
            return False
    return True

# Vérifie que deux chiffres ne sont pas consécutifs
def not_consecutive_digits(d1, d2):
    return abs(int(d1) - int(d2)) != 1

# Générer tous les mots de passe valides
passwords = []
for last_digit in digits:
    if last_digit != "4" and not_consecutive_digits("4", last_digit):
        for middle_letters in itertools.permutations(
            [c for c in letters if c != "w"], 2
        ):  # 2 lettres uniques différentes de 'w'
            if no_consecutive_letters(middle_letters):
                pwd = "4" + "w" + "".join(middle_letters) + last_digit
                passwords.append(pwd)

print("Exemple de passwords générés :", passwords[:10])

# Boucle brute force académique
for pwd in passwords:
    inputs = driver.find_elements(By.TAG_NAME, "input")

    inputs[0].clear()
    inputs[1].clear()

    # Saisir la même valeur dans les deux inputs
    inputs[0].send_keys(pwd)
    inputs[1].send_keys(pwd)

    # Cliquer sur le bouton de soumission
    driver.find_element(By.TAG_NAME, "button").click()

    # Lire le message affiché
    message = driver.find_element(By.ID, "message").text
    print(f"Test avec {pwd}/{pwd} → {message}")

    if "réussie" in message:
        print("✅ Identifiants trouvés :", pwd, pwd)
        break

driver.quit()