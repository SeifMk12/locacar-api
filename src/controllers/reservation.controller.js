import * as reservationService from '../services/reservation.service.js';

export const create = async (req, res) =>
  res.status(201).json(await reservationService.create(req.user, req.validated.body));

export const list = async (req, res) =>
  res.json(await reservationService.list(req.user, req.validated.query));

export const recent = async (req, res) =>
  res.json(await reservationService.recent(req.user, req.validated.query.limit));

export const getById = async (req, res) =>
  res.json(await reservationService.getById(req.user, req.validated.params.id));

export const cancel = async (req, res) =>
  res.json(await reservationService.cancel(req.user, req.validated.params.id));

export const confirm = async (req, res) =>
  res.json(await reservationService.confirm(req.validated.params.id));

export const complete = async (req, res) =>
  res.json(await reservationService.complete(req.validated.params.id));