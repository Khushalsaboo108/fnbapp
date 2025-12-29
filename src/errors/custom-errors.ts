export class AppError extends Error {
  public status?: number;
  public data: any;
  constructor(status: number, message: string, data: any = undefined) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

export class BadRequestException extends Error {
  data?: {property?: string; message: string[]}[];
  constructor(responseData: any, message: string = 'Bad request') {
    super(message);
    this.data = responseData;
  }

  getError(fieldName: string): string {
    const error = this.data?.find(e => e.property === fieldName);
    return error?.message?.join(', ') || '';
  }

  getParsed(): {[key: string]: string} {
    const parsed: {[key: string]: string} = {};
    this.data?.forEach(e => {
      parsed[e.property || ''] = e.message.join(', ');
    });
    return parsed;
  }
}
