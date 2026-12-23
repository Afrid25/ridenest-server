// Service theke jei error throw kori, segulo-i ekhane. Status code ta shathe niye jay.
export class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// errorHandler ei class diye bujhe: eta amader nijer error, user ke message dekhano safe.
