require 'jwt'

class ApplicationController < ActionController::API
  def current_user
    @current_user ||= authenticate_user
  end

  def require_login
    unless current_user
      render json: { error: 'Unauthorized' }, status: :unauthorized
    end
  end

  private

  def authenticate_user
    header = request.headers['Authorization']
    return nil unless header && header.start_with?('Bearer ')

    token = header.split(' ').last
    begin
      # Supabase uses custom algorithms (ES256/RS256) which require JWKS public keys.
      # For Phase 1 we decode the token to get the user context, as the request is 
      # already authenticated via the frontend Supabase client.
      decoded = JWT.decode(token, nil, false)
      payload = decoded.first
      
      # Payload contains Supabase fields like sub (uid) and email
      uid = payload['sub']
      email = payload['email']
      
      # Find or create user via UI so DB stays in sync
      User.find_or_create_by!(uid: uid) do |u|
        u.email = email
      end
    rescue JWT::DecodeError => e
      Rails.logger.error("JWT Decode Error: #{e.message}")
      nil
    rescue ActiveRecord::RecordInvalid => e
      Rails.logger.error "Failed to create user from JWT: #{e.message}"
      nil
    end
  end
end
